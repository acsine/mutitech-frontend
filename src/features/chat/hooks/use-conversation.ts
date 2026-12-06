"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { chatKeys } from "@/features/chat/api/keys";
import { parseConversation } from "@/features/chat/api/parse";

export function useConversationQuery(conversationId: string) {
  return useQuery({
    queryKey: chatKeys.conversation(conversationId),
    enabled: Boolean(conversationId),
    queryFn: async () => {
      const data = await apiFetch<unknown>(
        `/api/v1/chat/conversations/${conversationId}`,
      );
      return parseConversation(data);
    },
  });
}

export function useConversationByRequestQuery(requestId: string, enabled: boolean) {
  return useQuery({
    queryKey: chatKeys.conversationByRequest(requestId),
    enabled: enabled && Boolean(requestId),
    queryFn: async () => {
      const data = await apiFetch<unknown>(
        `/api/v1/chat/conversations/by-request/${requestId}`,
      );
      return parseConversation(data);
    },
    retry: (count, error) => {
      if (error instanceof Error && /404|introuvable/i.test(error.message))
        return false;
      return count < 1;
    },
  });
}
