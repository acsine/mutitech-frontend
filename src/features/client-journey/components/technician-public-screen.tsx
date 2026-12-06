"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ShieldCheck, Star } from "lucide-react";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import { PageTransition } from "@/components/layout/page-transition";
import { ClientShell } from "@/features/client-journey/components/client-shell";
import { ClientQueryState } from "@/features/client-journey/components/client-query-state";
import {
  useTechnicianPublicProfile,
  useTechnicianReputation,
} from "@/features/client-journey/hooks/use-technician-directory";
import { useSpecialtiesQuery } from "@/features/technician-workspace/hooks/use-specialties-query";
import { resolveSpecialtyLabels } from "@/lib/referential/specialty-display";

function trustTone(level: string | undefined): "trust" | "success" | "brand" {
  if (level === "elevated") return "success";
  if (level === "standard") return "trust";
  return "brand";
}

export function TechnicianPublicScreen({ userId }: { userId: string }) {
  const t = useTranslations("ClientJourney.technician");
  const profileQ = useTechnicianPublicProfile(userId);
  const repQ = useTechnicianReputation(userId);
  const specsQ = useSpecialtiesQuery();
  const specMap = new Map((specsQ.data ?? []).map((s) => [s.id, s.label]));

  const trustKey = profileQ.data?.trust_level;
  const trustLabel =
    trustKey === "elevated"
      ? t("trustElevated")
      : trustKey === "standard"
        ? t("trustStandard")
        : trustKey === "emerging"
          ? t("trustEmerging")
          : null;

  return (
    <ClientShell>
      <PageTransition>
        <div className="w-full space-y-4 pb-10">
        <Header title={t("title")} />
        <ClientQueryState
          isLoading={profileQ.isLoading}
          isError={profileQ.isError}
          onRetry={() => void profileQ.refetch()}
        >
          {profileQ.data ? (
            <Card className="space-y-4 p-4">
              <div className="flex items-start gap-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-[var(--radius-lg)] bg-brand-surface">
                  {profileQ.data.photo_url ? (
                    <Image
                      src={profileQ.data.photo_url}
                      alt={t("photoAlt", { name: profileQ.data.display_name })}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex size-full items-center justify-center text-2xl font-bold text-brand-strong">
                      {profileQ.data.display_name.slice(0, 1)}
                    </span>
                  )}
                </div>
                <div className="min-w-0 space-y-2">
                  <h1 className="text-xl font-bold">{profileQ.data.display_name}</h1>
                  <p className="inline-flex items-center gap-1 text-sm text-trust">
                    <ShieldCheck className="size-4" aria-hidden />
                    {t("verified")}
                  </p>
                  {trustLabel ? (
                    <Tag tone={trustTone(profileQ.data.trust_level)}>{trustLabel}</Tag>
                  ) : null}
                </div>
              </div>
              {profileQ.data.bio ? (
                <p className="text-sm leading-relaxed text-muted">{profileQ.data.bio}</p>
              ) : null}
              <p className="text-sm text-muted">
                {t("experience", { years: profileQ.data.years_experience })}
              </p>
              <ul className="flex flex-wrap gap-2">
                {resolveSpecialtyLabels(profileQ.data, specMap).map((spec) => (
                  <li
                    key={spec.id}
                    className="rounded-full bg-brand-surface px-2.5 py-1 text-[12px] font-semibold text-brand-strong"
                  >
                    {spec.label}
                  </li>
                ))}
              </ul>
              {repQ.data ? (
                <p className="text-sm font-semibold text-ink-primary">
                  {t("compositeTrust", {
                    score: Math.round(repQ.data.composite_score),
                    rating: repQ.data.average_rating.toFixed(1),
                    count: repQ.data.review_count,
                  })}
                </p>
              ) : null}
            </Card>
          ) : null}
        </ClientQueryState>

        {profileQ.data?.portfolio_urls?.length ? (
          <section aria-labelledby="portfolio-title">
            <h2 id="portfolio-title" className="text-sm font-semibold">
              {t("portfolioTitle")}
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {profileQ.data.portfolio_urls.map((url) => (
                <li
                  key={url}
                  className="relative aspect-square overflow-hidden rounded-[var(--radius-md)] border border-hairline"
                >
                  <Image
                    src={url}
                    alt={t("portfolioPhotoAlt")}
                    fill
                    sizes="(max-width: 512px) 45vw, 160px"
                    className="object-cover"
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <ClientQueryState
          isLoading={repQ.isLoading}
          isError={repQ.isError}
          isEmpty={!repQ.data?.recent_reviews?.length}
          emptyTitle={t("noReviews")}
          onRetry={() => void repQ.refetch()}
        >
          {repQ.data ? (
            <section aria-labelledby="reviews-title">
              <h2 id="reviews-title" className="text-sm font-semibold">
                {t("reviewsTitle", {
                  rating: repQ.data.average_rating.toFixed(1),
                  count: repQ.data.review_count,
                })}
              </h2>
              <ul className="mt-3 space-y-2">
                {repQ.data.recent_reviews.map((review) => {
                  const row = review as {
                    id: string;
                    rating: number;
                    comment: string | null;
                    created_at?: string;
                  };
                  return (
                    <li key={row.id}>
                      <Card className="p-3 text-sm">
                        <p className="inline-flex items-center gap-1 font-semibold">
                          <Star className="size-4 text-warning" aria-hidden />
                          {row.rating}/5
                        </p>
                        {row.comment ? (
                          <p className="mt-1 text-muted">{row.comment}</p>
                        ) : null}
                        <p className="mt-2 text-[11px] text-muted">{t("reviewAnonymous")}</p>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </ClientQueryState>
        </div>
      </PageTransition>
    </ClientShell>
  );
}