"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import type { ChatMessage } from "@/features/chat/api/parse";
import { useSignedFileUrl } from "@/features/chat/hooks/use-signed-file-url";

export function MessageBubble({
  message,
  mine,
  readByPeer,
}: {
  message: ChatMessage;
  mine: boolean;
  readByPeer?: boolean;
}) {
  const t = useTranslations("Chat");
  const imageQ = useSignedFileUrl(message.kind === "image" ? message.file_id : null);

  return (
    <article
      className={cn(
        "max-w-[88%] rounded-[var(--radius-md)] px-3 py-2 text-sm shadow-sm",
        mine
          ? "ms-auto bg-brand-strong text-white"
          : "me-auto border border-hairline bg-surface text-ink-primary",
      )}
      aria-label={mine ? t("bubbleOutgoing") : t("bubbleIncoming")}
    >
      {message.kind === "text" ? (
        <p className="wrap-break-word whitespace-pre-wrap">{message.body_text}</p>
      ) : imageQ.data?.url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageQ.data.url}
          alt={t("photoAlt")}
          className="max-h-56 w-full rounded-[var(--radius-sm)] object-cover"
        />
      ) : (
        <p className="text-xs opacity-80">{t("photoLoading")}</p>
      )}
      <footer className="mt-1 flex items-center justify-end gap-2 text-[10px] opacity-80">
        <time dateTime={message.created_at}>
          {new Date(message.created_at).toLocaleTimeString(undefined, {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </time>
        {mine && readByPeer ? <span aria-label={t("readReceipt")}>✓✓</span> : null}
      </footer>
    </article>
  );
}
