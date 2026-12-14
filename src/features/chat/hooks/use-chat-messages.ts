"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { clientEnv } from "@/lib/env";
import { chatKeys } from "@/features/chat/api/keys";
import { parseMessageList } from "@/features/chat/api/parse";
import type { ChatMessage } from "@/features/chat/api/parse";
import {
  apiBaseToWsBase,
  ChatRealtimeClient,
  type ChatReadEvent,
  type ChatTransportMode,
} from "@/features/chat/lib/chat-realtime";
import { mergeMessagesChronologically } from "@/features/chat/lib/message-order";
import { enrichMessagesDisplay } from "@/features/chat/api/enrich-messages-display";

export function useChatMessages(conversationId: string, enabled: boolean) {
  const [liveMessages, setLiveMessages] = useState<ChatMessage[]>([]);
  const [readEvents, setReadEvents] = useState<ChatReadEvent[]>([]);
  const [transportMode, setTransportMode] = useState<ChatTransportMode>("polling");
  const pollCursorRef = useRef<string | null>(null);

  const historyQ = useQuery({
    queryKey: chatKeys.messages(conversationId),
    enabled: enabled && Boolean(conversationId),
    queryFn: async () => {
      const data = await apiFetch<unknown>(
        `/api/v1/chat/conversations/${conversationId}/messages?limit=50`,
      );
      return parseMessageList(data);
    },
  });

  useEffect(() => {
    const items = historyQ.data?.items ?? [];
    setLiveMessages(items);
    if (items.length > 0 && historyQ.data?.next_cursor) {
      pollCursorRef.current = historyQ.data.next_cursor;
    }
  }, [historyQ.data]);

  const issueWsToken = useCallback(async () => {
    const data = await apiFetch<{ token: string }>("/api/v1/chat/ws-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation_id: conversationId }),
    });
    return data.token;
  }, [conversationId]);

  const pollAfter = useCallback(async () => {
    const params = new URLSearchParams();
    params.set("limit", "50");
    if (pollCursorRef.current) params.set("after", pollCursorRef.current);
    const data = await apiFetch<unknown>(
      `/api/v1/chat/conversations/${conversationId}/messages?${params}`,
    );
    const parsed = parseMessageList(data);
    if (parsed.items.length > 0 && parsed.next_cursor) {
      pollCursorRef.current = parsed.next_cursor;
    }
    return parsed.items;
  }, [conversationId]);

  useEffect(() => {
    if (!enabled || !conversationId) return undefined;
    const client = new ChatRealtimeClient({
      conversationId,
      wsBaseUrl: apiBaseToWsBase(clientEnv.NEXT_PUBLIC_API_BASE_URL),
      issueWsToken,
      pollAfter,
      onMessage: (message) => {
        void (async () => {
          const [enriched] = await enrichMessagesDisplay(conversationId, [message]);
          const next = enriched ?? message;
          setLiveMessages((prev) => mergeMessagesChronologically(prev, [next]));
        })();
      },
      onRead: (event) => {
        setReadEvents((prev) => [...prev, event]);
      },
      onModeChange: setTransportMode,
    });
    client.start();
    return () => client.stop();
  }, [conversationId, enabled, issueWsToken, pollAfter]);

  const messages = useMemo(() => liveMessages, [liveMessages]);

  return {
    messages,
    readEvents,
    transportMode,
    isLoading: historyQ.isLoading,
    isError: historyQ.isError,
    refetch: historyQ.refetch,
  };
}
