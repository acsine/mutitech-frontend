"use client";

import { useRef, useState } from "react";
import { ImagePlus, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { presignUploadFromFile } from "@/lib/files/presign-upload";

export function MessageComposer({
  disabled,
  onSendText,
  onSendImage,
}: {
  disabled: boolean;
  onSendText: (text: string) => Promise<void>;
  onSendImage: (fileId: string) => Promise<void>;
}) {
  const t = useTranslations("Chat");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function submitText() {
    const value = text.trim();
    if (!value || disabled || busy) return;
    setBusy(true);
    setError(null);
    try {
      await onSendText(value);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("sendError"));
    } finally {
      setBusy(false);
    }
  }

  async function onFileChange(file: File | undefined) {
    if (!file || disabled || busy) return;
    setBusy(true);
    setError(null);
    try {
      const { fileId } = await presignUploadFromFile(file, "other");
      await onSendImage(fileId);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("photoError"));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-16 z-30 mx-auto w-full max-w-lg border-t border-hairline bg-surface/95 px-4 py-3 backdrop-blur-sm">
      <label className="sr-only" htmlFor="chat-input">
        {t("composerLabel")}
      </label>
      <div className="flex items-end gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => void onFileChange(e.target.files?.[0])}
        />
        <Button
          type="button"
          variant="ghost"
          className="shrink-0"
          disabled={disabled || busy}
          aria-label={t("attachPhoto")}
          onClick={() => fileRef.current?.click()}
        >
          <ImagePlus className="size-5" aria-hidden />
        </Button>
        <Textarea
          id="chat-input"
          label={t("composerLabel")}
          value={text}
          rows={2}
          disabled={disabled || busy}
          placeholder={disabled ? t("readOnlyHint") : t("composerPlaceholder")}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => {
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void submitText();
            }
          }}
          aria-describedby={error ? "chat-error" : undefined}
        />
        <Button
          type="button"
          variant="primary"
          className="shrink-0"
          loading={busy}
          disabled={disabled || busy || text.trim().length === 0}
          aria-label={t("send")}
          onClick={() => void submitText()}
        >
          <Send className="size-5" aria-hidden />
        </Button>
      </div>
      {error ? (
        <p id="chat-error" className="mt-2 text-xs text-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
