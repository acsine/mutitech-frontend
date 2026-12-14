"use client";

import { useState } from "react";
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
  const [showOriginal, setShowOriginal] = useState(false);
  const translated =
    message.translation_applied &&
    message.body_text_original &&
    message.body_text_original !== message.body_text;
  const textBody =
    translated && showOriginal ? message.body_text_original : message.body_text;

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
        <>
          <p className="wrap-break-word whitespace-pre-wrap">{textBody}</p>
          {translated ? (
            <button
              type="button"
              className={cn(
                "mt-1 text-[0.6875rem] font-semibold underline underline-offset-2",
                mine ? "text-white/90" : "text-trust",
              )}
              onClick={() => setShowOriginal((v) => !v)}
            >
              {showOriginal ? t("showTranslation") : t("showOriginal")}
            </button>
          ) : null}
        </>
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
