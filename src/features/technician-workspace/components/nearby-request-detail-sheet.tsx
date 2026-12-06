"use client";

import { useTranslations } from "next-intl";
import { FileImage, SlidersHorizontal } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tag } from "@/components/ui/tag";
import { useSignedFileUrl } from "@/features/chat/hooks/use-signed-file-url";
import { LocationPrivacyHint } from "@/features/technician-workspace/components/location-privacy-hint";
import { useRequestDetailQuery } from "@/features/technician-workspace/hooks/use-request-detail";
import { useSpecialtiesQuery } from "@/features/technician-workspace/hooks/use-specialties-query";

function RequestPhotoTile({ fileId, alt }: { fileId: string; alt: string }) {
  const signed = useSignedFileUrl(fileId);
  const frame =
    "relative size-28 shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-hairline bg-canvas sm:size-32";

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

  return (
    <BottomSheet open={open} title={t("detailTitle")} onClose={onClose}>
      {detailQ.isLoading ? (
        <div className="flex flex-col gap-3" aria-busy>
          <Skeleton className="h-24 w-full rounded-[var(--radius-md)]" />
          <Skeleton className="h-16 w-full rounded-[var(--radius-md)]" />
        </div>
      ) : null}
      {detailQ.isError ? (
        <div className="space-y-3 text-sm">
          <p className="text-danger">{t("detailError")}</p>
          <Button type="button" variant="secondary" onClick={() => void detailQ.refetch()}>
            {t("detailRetry")}
          </Button>
        </div>
      ) : null}
      {detail ? (
        <div className="flex flex-col gap-4">
          {distanceM != null ? (
            <p className="text-sm text-muted">
              {t("distance", { km: (distanceM / 1000).toFixed(1) })}
              {estimatedMinutes != null
                ? ` · ${t("eta", { minutes: estimatedMinutes })}`
                : null}
            </p>
          ) : null}

          <div className="space-y-2">
            <Tag tone="trust">{specialtyLabel ?? detail.specialty_id}</Tag>
            <p className="text-[12px] font-semibold uppercase text-warning">{detail.urgency}</p>
            <p className="text-sm leading-relaxed text-ink-primary">{detail.description}</p>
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
              <ul className="mt-2 flex gap-2 overflow-x-auto pb-1">
                {photos.map((fileId) => (
                  <li key={fileId}>
                    <RequestPhotoTile fileId={fileId} alt={t("detailPhotoAlt")} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <Button type="button" fullWidth onClick={onQuote}>
            <SlidersHorizontal className="size-4" aria-hidden />
            {t("sendQuote")}
          </Button>
        </div>
      ) : null}
    </BottomSheet>
  );
}