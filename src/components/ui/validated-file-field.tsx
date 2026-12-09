"use client";

import { useId, useState } from "react";
import { CloudUpload } from "lucide-react";
import { cn } from "@/lib/cn";
import { fieldErrorClass, fieldLabelClass, fieldWrapperClass } from "@/components/ui/field-sizes";
import type { FieldSize } from "@/components/ui/field-sizes";

type Props = {
  label: string;
  hint?: string;
  optional?: boolean;
  accept: string;
  fieldSize?: FieldSize;
  fileName?: string | null;
  previewUrl?: string | null;
  pdfSelected?: boolean;
  uploading?: boolean;
  progress?: number;
  error?: string | null;
  onValidateAndSelect: (file: File) => void | Promise<void>;
};

/**
 * Sélection de fichier avec validation métier avant callback (pas d’upload implicite).
 */
export function ValidatedFileField({
  label,
  hint,
  optional,
  accept,
  fieldSize = "default",
  fileName,
  previewUrl,
  pdfSelected,
  uploading,
  progress = 0,
  error,
  onValidateAndSelect,
}: Props) {
  const inputId = useId();
  const [localError, setLocalError] = useState<string | null>(null);

  const displayError = error ?? localError;

  return (
    <div
      className={cn(
        "rounded-[var(--radius-md)] border border-hairline bg-surface p-3",
        fieldWrapperClass(fieldSize),
      )}
    >
      <p className={fieldLabelClass(fieldSize)}>
        {label}
        {optional ? (
          <span className="font-normal text-muted"> (facultatif)</span>
        ) : null}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
      {previewUrl ? (
        <div className="relative mt-3 h-32 w-full overflow-hidden rounded-[var(--radius-md)] border border-hairline bg-canvas">
          {/* eslint-disable-next-line @next/next/no-img-element -- aperçu blob local */}
          <img src={previewUrl} alt="" className="size-full object-contain" />
        </div>
      ) : pdfSelected ? (
        <p className="mt-3 rounded-[var(--radius-md)] border border-hairline bg-canvas px-3 py-2 text-sm text-ink-secondary">
          PDF sélectionné — lisible après envoi dans votre dossier.
        </p>
      ) : null}
      {fileName ? (
        <p className="mt-2 truncate text-xs text-ink-secondary">{fileName}</p>
      ) : null}
      <label
        htmlFor={inputId}
        className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-brand-strong"
      >
        <CloudUpload className="size-4 shrink-0" aria-hidden />
        Choisir un fichier
      </label>
      <input
        id={inputId}
        type="file"
        className="sr-only"
        accept={accept}
        disabled={uploading}
        onChange={(e) => {
          setLocalError(null);
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          void (async () => {
            try {
              await onValidateAndSelect(file);
            } catch (err) {
              setLocalError(
                err instanceof Error ? err.message : "Fichier refusé. Réessayez.",
              );
            }
          })();
        }}
      />
      {uploading ? (
        <p className="text-[0.75rem] text-muted" aria-live="polite">
          Envoi {Math.round(progress * 100)} %
        </p>
      ) : null}
      {displayError ? (
        <p className={fieldErrorClass(fieldSize)} role="alert">
          {displayError}
        </p>
      ) : null}
    </div>
  );
}