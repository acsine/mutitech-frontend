"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useSignedFileUrl } from "@/features/chat/hooks/use-signed-file-url";
import { Skeleton } from "@/components/ui/skeleton";

/** Aperçu d’un fichier déjà uploadé (GET signed-url). */
export function StoredFilePreview({
  fileId,
  label,
}: {
  fileId: string;
  label?: string;
}) {
  const t = useTranslations("Technician.candidature");
  const signed = useSignedFileUrl(fileId);

  if (signed.isLoading) {
    return <Skeleton className="h-32 w-full rounded-[var(--radius-md)]" />;
  }
  if (signed.isError || !signed.data?.url) {
    return (
      <p className="text-sm text-muted" role="alert">
        {t("filePreviewError")}
      </p>
    );
  }

  const url = signed.data.url;
  const lower = url.toLowerCase();
  const isPdf =
    lower.includes(".pdf") || lower.includes("application%2Fpdf") || lower.includes("pdf");

  return (
    <div className="space-y-1">
      {label ? <p className="text-xs font-semibold text-ink-secondary">{label}</p> : null}
      {isPdf ? (
        <iframe
          title={label ?? t("filePdfPreview")}
          src={url}
          className="h-48 w-full rounded-[var(--radius-md)] border border-hairline bg-canvas"
        />
      ) : (
        <div className="relative h-32 w-full overflow-hidden rounded-[var(--radius-md)] border border-hairline bg-canvas">
          <Image
            src={url}
            alt={label ?? ""}
            fill
            unoptimized
            className="object-contain"
            sizes="320px"
          />
        </div>
      )}
    </div>
  );
}