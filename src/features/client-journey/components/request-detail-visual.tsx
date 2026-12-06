"use client";

import Image from "next/image";
import { Wrench } from "lucide-react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { useSignedFileUrl } from "@/features/chat/hooks/use-signed-file-url";
import { SPECIALTY_CATEGORY_MEDIA } from "@/features/client-journey/lib/specialty-category-media";
import { PILOT_SPECIALTIES } from "@/lib/referential/pilot-specialties";

type SpecialtyId = (typeof PILOT_SPECIALTIES)[number]["id"];

function isSpecialtyId(value: string): value is SpecialtyId {
  return value in SPECIALTY_CATEGORY_MEDIA;
}

/**
 * Visuel d’en-tête fiche demande : photo déposée ou pictogramme de panne.
 */
export function RequestDetailVisual({
  photoFileId,
  specialtyId,
}: {
  photoFileId: string | null;
  specialtyId: string;
}) {
  const t = useTranslations("ClientJourney.requestDetail");
  const tHome = useTranslations("ClientJourney.home");
  const signedQ = useSignedFileUrl(photoFileId);

  const frameClass =
    "relative size-24 shrink-0 overflow-hidden rounded-[var(--radius-lg)] border border-hairline bg-canvas sm:size-28";

  if (photoFileId) {
    if (signedQ.isLoading) {
      return <Skeleton className={frameClass} aria-hidden />;
    }
    if (signedQ.data?.url) {
      return (
        <div className={frameClass}>
          {/* eslint-disable-next-line @next/next/no-img-element -- URL signée éphémère */}
          <img
            src={signedQ.data.url}
            alt={t("photoAlt")}
            className="size-full object-cover"
          />
        </div>
      );
    }
  }

  if (isSpecialtyId(specialtyId)) {
    const media = SPECIALTY_CATEGORY_MEDIA[specialtyId];
    return (
      <div className={frameClass}>
        <Image
          src={media.src}
          alt={tHome(media.altKey)}
          fill
          className="object-cover"
          sizes="7rem"
        />
      </div>
    );
  }

  return (
    <div
      className={`${frameClass} flex items-center justify-center bg-brand-surface`}
      aria-hidden
    >
      <Wrench className="size-10 text-brand-strong" strokeWidth={1.75} />
      <span className="sr-only">{t("fallbackIconLabel")}</span>
    </div>
  );
}