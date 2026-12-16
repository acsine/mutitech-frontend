"use client";

import { useTranslations } from "next-intl";
import { Clock, FileImage, MapPin, SlidersHorizontal } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tag, type TagTone } from "@/components/ui/tag";
import { useSignedFileUrl } from "@/features/chat/hooks/use-signed-file-url";
import { LocationPrivacyHint } from "@/features/technician-workspace/components/location-privacy-hint";
import { useRequestDetailQuery } from "@/features/technician-workspace/hooks/use-request-detail";
import { useSpecialtiesQuery } from "@/features/technician-workspace/hooks/use-specialties-query";

function urgencyTagTone(urgency: string): TagTone {
  const value = urgency.toLowerCase();
  if (value === "urgent" || value === "critical" || value === "high") {
    return "warning";
  }
  return "neutral";
}

function RequestPhotoTile({ fileId, alt }: { fileId: string; alt: string }) {
  const signed = useSignedFileUrl(fileId);
  const frame =
    "relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-md)] border border-hairline bg-canvas sm:aspect-square";

  if (signed.isLoading) {
    return <Skeleton className={frame} aria-hidden />;
  }
  if (!signed.data?.url) {
    return (
      <div
        className={`${frame} flex items-center justify-center text-muted`}
        aria-hidden
      >
        <FileImage className="size-8" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <a
      href={signed.data.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${frame} block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-trust`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- URL signée éphémère */}
      <img src={signed.data.url} alt={alt} className="size-full object-cover" />
    </a>
  );
}

export function NearbyRequestDetailSheet({
  open,
  requestId,
  distanceM,
  estimatedMinutes,
  onClose,
  onQuote,
}: {
  open: boolean;
  requestId: string;
  distanceM?: number;
  estimatedMinutes?: number;
  onClose: () => void;
  onQuote: () => void;
}) {
  const t = useTranslations("Technician.nearby");
  const detailQ = useRequestDetailQuery(requestId, open);
  const specialtiesQ = useSpecialtiesQuery();

  const detail = detailQ.data;
  const specialtyLabel =
    specialtiesQ.data?.find((s) => s.id === detail?.specialty_id)?.label ??
    detail?.specialty_id;

  const photos = detail?.photo_file_ids ?? [];
  const obfuscated = detail?.location?.obfuscated !== false;

  const urgencyKey = (() => {
    const value = detail?.urgency.toLowerCase() ?? "";
    if (value === "urgent" || value === "critical" || value === "high") {
      return "urgencyUrgent" as const;
    }
    return "urgencyNormal" as const;
  })();

  const footer = detail ? (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
      <Button
        type="button"
        variant="secondary"
        className="sm:min-w-[9rem]"
        onClick={onClose}
      >
        {t("detailClose")}
      </Button>
      <Button type="button" className="sm:min-w-[11rem]" onClick={onQuote}>
        <SlidersHorizontal className="size-4" aria-hidden />
        {t("sendQuote")}
      </Button>
    </div>
  ) : null;

  return (
    <BottomSheet
      open={open}
      title={t("detailTitle")}
      size="wide"
      closeLabel={t("detailClose")}
      onClose={onClose}
      footer={footer}
    >
      {detailQ.isLoading ? (
        <div className="flex flex-col gap-4" aria-busy>
          <Skeleton className="h-6 w-40 rounded-[var(--radius-md)]" />
          <Skeleton className="h-28 w-full rounded-[var(--radius-md)]" />
          <Skeleton className="h-20 w-full rounded-[var(--radius-md)]" />
        </div>
      ) : null}
      {detailQ.isError ? (
        <div className="space-y-3 text-sm">
          <p className="text-danger">{t("detailError")}</p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void detailQ.refetch()}
          >
            {t("detailRetry")}
          </Button>
        </div>
      ) : null}
      {detail ? (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              {distanceM != null ? (
                <span className="inline-flex items-center gap-2 font-semibold text-ink-primary">
                  <MapPin className="size-4 shrink-0 text-brand-strong" aria-hidden />
                  {t("distance", { km: (distanceM / 1000).toFixed(1) })}
                </span>
              ) : null}
              {estimatedMinutes != null ? (
                <span className="inline-flex items-center gap-2 text-muted">
                  <Clock className="size-4 shrink-0" aria-hidden />
                  {t("eta", { minutes: estimatedMinutes })}
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Tag tone="trust">{specialtyLabel ?? detail.specialty_id}</Tag>
              <Tag tone={urgencyTagTone(detail.urgency)}>{t(urgencyKey)}</Tag>
            </div>
          </div>

          <div className="rounded-[var(--radius-lg)] border border-hairline bg-canvas px-4 py-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t("detailDescriptionLabel")}
            </h3>
            <p className="mt-2 break-all whitespace-pre-wrap text-base leading-relaxed text-ink-primary">
              {detail.description}
            </p>
          </div>

          <LocationPrivacyHint obfuscated={obfuscated} />

          <section aria-labelledby="nearby-request-photos-heading">
            <h3
              id="nearby-request-photos-heading"
              className="text-sm font-semibold text-ink-primary"
            >
              {t("detailPhotos", { count: photos.length })}
            </h3>
            {photos.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{t("detailNoPhotos")}</p>
            ) : (
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((fileId) => (
                  <li key={fileId}>
                    <RequestPhotoTile fileId={fileId} alt={t("detailPhotoAlt")} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}
    </BottomSheet>
  );
}
