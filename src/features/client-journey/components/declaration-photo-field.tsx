"use client";

import { useId, useRef, useState, type DragEvent, type ReactNode } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export type DeclarationPhotoItem = {
  fileId: string;
  previewUrl: string;
};

/**
 * Photos de déclaration invitée : galerie, multi-sélection et prise via appareil photo.
 */
export function DeclarationPhotoField({
  items,
  uploading,
  uploadProgress,
  maxCount = 10,
  onPickFiles,
  onRemove,
  error,
}: {
  items: readonly DeclarationPhotoItem[];
  uploading: boolean;
  uploadProgress: number;
  maxCount?: number;
  onPickFiles: (files: FileList) => void;
  onRemove: (fileId: string) => void;
  error?: string;
}) {
  const t = useTranslations("ClientJourney.declare");
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const atLimit = items.length >= maxCount;

  function openPicker() {
    if (uploading || atLimit) return;
    inputRef.current?.click();
  }

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-semibold text-ink-primary lg:text-base">
          {t("photosLabel")}
        </label>
        <span className="text-xs text-muted">
          {t("photosCount", { count: items.length })} / {maxCount}
        </span>
      </div>
      <p id={`${inputId}-hint`} className="text-xs text-muted">
        {t("photosHint")}
      </p>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png"
        multiple
        capture="environment"
        className="sr-only"
        disabled={uploading || atLimit}
        aria-describedby={`${inputId}-hint`}
        onChange={(event) => {
          const list = event.target.files;
          if (list?.length) onPickFiles(list);
          event.target.value = "";
        }}
      />

      <MotionDropZone
        dragOver={dragOver}
        onDragOver={(event: DragEvent) => {
          event.preventDefault();
          if (!uploading && !atLimit) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event: DragEvent) => {
          event.preventDefault();
          setDragOver(false);
          if (uploading || atLimit) return;
          const list = event.dataTransfer.files;
          if (list.length) onPickFiles(list);
        }}
      >
        <Button
          type="button"
          variant="secondary"
          fullWidth
          disabled={uploading || atLimit}
          className="min-h-12"
          onClick={openPicker}
        >
          {uploading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <ImagePlus className="size-4" aria-hidden />
          )}
          {atLimit ? t("photosLimit") : t("photosAdd")}
        </Button>
        {uploading ? (
          <p className="mt-2 text-center text-xs text-muted" role="status" aria-live="polite">
            {t("photosUploading", { percent: Math.round(uploadProgress * 100) })}
          </p>
        ) : null}
      </MotionDropZone>

      {error ? (
        <p className="text-xs text-error" role="alert">
          {error}
        </p>
      ) : null}

      {items.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-label={t("photosLabel")}>
          {items.map((item) => (
            <li
              key={item.fileId}
              className="relative aspect-square overflow-hidden rounded-[var(--radius-md)] border border-hairline bg-canvas"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- aperçus blob locaux */}
              <img src={item.previewUrl} alt="" className="size-full object-cover" />
              <button
                type="button"
                className="absolute top-1 right-1 flex size-9 items-center justify-center rounded-full bg-ink-primary/75 text-white"
                aria-label={t("photosRemove")}
                onClick={() => onRemove(item.fileId)}
                disabled={uploading}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function MotionDropZone({
  children,
  dragOver,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  children: ReactNode;
  dragOver: boolean;
  onDragOver: (event: DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (event: DragEvent) => void;
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-dashed border-hairline p-3 transition-colors",
        dragOver && "border-brand-strong bg-brand-surface/40",
      )}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {children}
    </div>
  );
}