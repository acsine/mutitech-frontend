"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ShieldCheck, Star } from "lucide-react";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import { ButtonLink } from "@/components/ui/button-link";
import { TechnicianQueryState } from "./technician-query-state";
import { TechnicianStatusTag } from "./technician-status-tag";
import { useOwnPublicProfileQuery } from "@/features/technician-workspace/hooks/use-public-profile";
import { useTechnicianProfileQuery } from "@/features/technician-workspace/hooks/use-technician-profile";
import { useTechnicianZonesQuery } from "@/features/technician-workspace/hooks/use-technician-zones";
import { useSpecialtiesQuery } from "@/features/technician-workspace/hooks/use-specialties-query";
import { useSignedFileUrl } from "@/features/chat/hooks/use-signed-file-url";
import { resolveSpecialtyLabels } from "@/lib/referential/specialty-display";
import { useAuthReady } from "@/features/auth/hooks/use-auth-ready";
import { useSessionStore } from "@/features/auth/store/session";
import { TECH_STATUS, canEditCandidature } from "@/features/technician-workspace/lib/status";
import { useTechnicianCitiesQuery } from "@/features/technician-workspace/hooks/use-cities-query";

function ProfilePhoto({
  displayName,
  photoUrl,
  photoFileId,
  alt,
}: {
  displayName: string;
  photoUrl: string | null | undefined;
  photoFileId: string | null | undefined;
  alt: string;
}) {
  const signed = useSignedFileUrl(photoUrl ? null : photoFileId);
  const src = photoUrl ?? signed.data?.url ?? null;

  return (
    <div className="relative size-24 shrink-0 overflow-hidden rounded-[var(--radius-lg)] bg-brand-surface lg:size-28">
      {src ? (
        <Image src={src} alt={alt} fill sizes="112px" className="object-cover" unoptimized />
      ) : (
        <span className="flex size-full items-center justify-center text-3xl font-bold text-brand-strong">
          {displayName.slice(0, 1).toUpperCase()}
        </span>
      )}
    </div>
  );
}

export function PublicProfileScreen() {
  const t = useTranslations("Technician.publicProfile");
  const authReady = useAuthReady();
  const sessionUser = useSessionStore((s) => s.user);
  const profileQ = useTechnicianProfileQuery();
  const previewQ = useOwnPublicProfileQuery(authReady && profileQ.isSuccess);
  const zonesQ = useTechnicianZonesQuery(Boolean(profileQ.data));
  const citiesQ = useTechnicianCitiesQuery();
  const specsQ = useSpecialtiesQuery();

  const profile = profileQ.data;
  const preview = previewQ.data;
  const isValidated = profile?.status === TECH_STATUS.validated;
  const specMap = new Map((specsQ.data ?? []).map((s) => [s.id, s.label]));
  const specialtyLabels = preview ? resolveSpecialtyLabels(preview, specMap) : [];
  const primaryZone = zonesQ.data?.[0];
  const cityLabel =
    citiesQ.data?.find((c) => c.id === profile?.city_id)?.name ??
    profile?.city_id ??
    "—";

  return (
    <div className="flex flex-col gap-4">
      <Header title={t("title")} subtitle={t("subtitle")} />

      {!isValidated ? (
        <Card className="border-brand-tint/40 bg-brand-surface/50 p-4 text-sm text-ink-secondary">
          <p>{t("previewBanner")}</p>
          {profile && canEditCandidature(profile.status) ? (
            <ButtonLink href="/technicien/candidature" className="mt-3">
              {t("editCandidature")}
            </ButtonLink>
          ) : (
            <Link href="/technicien/statut" className="mt-2 inline-block font-semibold text-trust">
              {t("statusLink")}
            </Link>
          )}
        </Card>
      ) : null}

      <TechnicianQueryState
        isLoading={!authReady || previewQ.isLoading || profileQ.isLoading}
        isError={previewQ.isError || profileQ.isError}
        errorMessage={
          (previewQ.error ?? profileQ.error) instanceof Error
            ? (previewQ.error ?? profileQ.error)?.message
            : undefined
        }
        onRetry={() => {
          void previewQ.refetch();
          void profileQ.refetch();
        }}
      >
        {preview && profile ? (
          <Card className="space-y-5 p-4 lg:p-6">
            <div className="flex flex-wrap items-start gap-4">
              <ProfilePhoto
                displayName={preview.display_name}
                photoUrl={preview.photo_url ?? null}
                photoFileId={profile.photo_file_id}
                alt={t("photoAlt", { name: preview.display_name })}
              />
              <div className="min-w-0 flex-1 space-y-2">
                <h2 className="text-xl font-bold text-ink-primary lg:text-2xl">
                  {preview.display_name}
                </h2>
                {sessionUser?.email ? (
                  <p className="text-sm text-muted">{sessionUser.email}</p>
                ) : null}
                <div className="flex flex-wrap items-center gap-2">
                  <TechnicianStatusTag status={profile.status} />
                  {isValidated ? (
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-trust">
                      <ShieldCheck className="size-4" aria-hidden />
                      {t("verified")}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {preview.bio ? (
              <section>
                <h3 className="text-sm font-semibold text-ink-primary">{t("bioTitle")}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{preview.bio}</p>
              </section>
            ) : (
              <p className="text-sm text-muted">{t("bioEmpty")}</p>
            )}

            <section className="grid gap-3 sm:grid-cols-2">
              <div className="flex gap-3 rounded-[var(--radius-md)] border border-hairline bg-canvas px-3 py-2">
                <Star className="mt-0.5 size-5 shrink-0 text-brand-strong" aria-hidden />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t("ratingLabel")}
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink-primary">
                    {t("rating", {
                      value: preview.average_rating.toFixed(1),
                      years: preview.years_experience,
                    })}
                  </p>
                </div>
              </div>
              <div className="rounded-[var(--radius-md)] border border-hairline bg-canvas px-3 py-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {t("cityLabel")}
                </p>
                <p className="mt-1 text-sm font-medium text-ink-primary">{cityLabel}</p>
              </div>
              {primaryZone?.radius_km != null ? (
                <div className="rounded-[var(--radius-md)] border border-hairline bg-canvas px-3 py-2 sm:col-span-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t("zoneLabel")}
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink-primary">
                    {t("zoneValue", { km: primaryZone.radius_km })}
                  </p>
                </div>
              ) : null}
            </section>

            <section>
              <h3 className="text-sm font-semibold text-ink-primary">{t("specialtiesTitle")}</h3>
              {specialtyLabels.length > 0 ? (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {specialtyLabels.map((spec) => (
                    <li key={spec.id}>
                      <Tag tone="brand">{spec.label}</Tag>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted">{t("specialtiesEmpty")}</p>
              )}
            </section>
          </Card>
        ) : null}
      </TechnicianQueryState>
    </div>
  );
}