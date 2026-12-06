"use client";

import { useEffect, useMemo, useRef } from "react";
import { Wifi, WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Tag } from "@/components/ui/tag";
import { Link } from "@/navigation";
import { useSessionStore } from "@/features/auth/store/session";
import { ChatQueryState } from "@/features/chat/components/chat-query-state";
import { MessageBubble } from "@/features/chat/components/message-bubble";
import { MessageComposer } from "@/features/chat/components/message-composer";
import { useConversationQuery } from "@/features/chat/hooks/use-conversation";
import { useChatMessages } from "@/features/chat/hooks/use-chat-messages";
import { useSendMessageMutation } from "@/features/chat/hooks/use-send-message";
import { useMarkChatReadMutation } from "@/features/chat/hooks/use-mark-chat-read";
import { groupMessagesByDay } from "@/features/chat/lib/group-by-day";
import { EngagementShell } from "@/components/layout/engagement-shell";

export function ConversationScreen({ conversationId }: { conversationId: string }) {
  const t = useTranslations("Chat");
  const userId = useSessionStore((s) => s.user?.id ?? "");
  const convQ = useConversationQuery(conversationId);
  const messagesQ = useChatMessages(conversationId, Boolean(convQ.data));
  const sendM = useSendMessageMutation();
  const markReadM = useMarkChatReadMutation();
  const endRef = useRef<HTMLDivElement>(null);

  const readOnly = convQ.data ? convQ.data.status !== "active" : false;

  const dayGroups = useMemo(
    () =>
      groupMessagesByDay(messagesQ.messages, (date) =>
        date.toLocaleDateString(undefined, {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      ),
    [messagesQ.messages],
  );

  const peerReadIds = useMemo(
    () =>
      new Set(
        messagesQ.readEvents
          .filter((event) => event.user_id !== userId)
          .map((event) => event.message_id),
      ),
    [messagesQ.readEvents, userId],
  );

  const lastIncomingId = useMemo(() => {
    const incoming = [...messagesQ.messages]
      .reverse()
      .find((m) => m.sender_user_id !== userId);
    return incoming?.id ?? null;
  }, [messagesQ.messages, userId]);

  useEffect(() => {
    if (!lastIncomingId || !convQ.data) return;
    void markReadM.mutateAsync({ conversationId, messageId: lastIncomingId });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- accusé de lecture lié au dernier message entrant
  }, [conversationId, convQ.data, lastIncomingId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messagesQ.messages.length]);

  return (
    <EngagementShell>
      <div className="flex items-start justify-between gap-2">
        <Header
          title={t("conversationTitle")}
          subtitle={t("conversationSubtitle", {
            requestId: convQ.data?.request_id ?? "…",
          })}
        />
        <Link
          href="/messages"
          className="mt-1 text-sm font-semibold text-trust underline"
        >
          {t("backToList")}
        </Link>
      </div>
      <div
        className="mt-2 flex items-center gap-2 text-xs text-muted"
        role="status"
        aria-live="polite"
      >
        {messagesQ.transportMode === "websocket" ? (
          <Wifi className="size-3.5 text-success" aria-hidden />
        ) : (
          <WifiOff className="size-3.5 text-warning" aria-hidden />
        )}
        <span>
          {messagesQ.transportMode === "websocket" ? t("modeLive") : t("modePolling")}
        </span>
        {readOnly ? (
          <Tag tone="warning" className="ml-auto">
            {t("readOnly")}
          </Tag>
        ) : null}
      </div>
      <ChatQueryState
        isLoading={convQ.isLoading || messagesQ.isLoading}
        isError={convQ.isError || messagesQ.isError}
        onRetry={() => {
          void convQ.refetch();
          void messagesQ.refetch();
        }}
      >
        <div className="mt-4 space-y-4 pb-36">
          {dayGroups.map((group) => (
            <section key={group.dayKey} className="space-y-2">
              <h2 className="text-center text-xs font-semibold text-muted">
                {group.label}
              </h2>
              <div className="space-y-2" role="list">
                {group.messages.map((message) => (
                  <div key={message.id} role="listitem">
                    <MessageBubble
                      message={message}
                      mine={message.sender_user_id === userId}
                      readByPeer={
                        message.sender_user_id === userId
                          ? peerReadIds.has(message.id)
                          : undefined
                      }
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}
          <div ref={endRef} />
        </div>
      </ChatQueryState>
      <MessageComposer
        disabled={readOnly || sendM.isPending}
        onSendText={async (bodyText) => {
          await sendM.mutateAsync({
            conversationId,
            kind: "text",
            bodyText,
          });
        }}
        onSendImage={async (fileId) => {
          await sendM.mutateAsync({
            conversationId,
            kind: "image",
            fileId,
          });
        }}
      />
    </EngagementShell>
  );
}
