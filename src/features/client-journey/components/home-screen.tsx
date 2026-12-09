"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Clock, LocateFixed, ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import { ClientShell } from "@/features/client-journey/components/client-shell";
import { HomeCategoryGrid } from "@/features/client-journey/components/home-category-grid";
import { useTechnicianDirectory } from "@/features/client-journey/hooks/use-technician-directory";
import { ClientQueryState } from "@/features/client-journey/components/client-query-state";
import { Logo } from "@/components/ui/logo";
import { techniciansForMap } from "@/features/client-journey/lib/technicians-for-map";
import { TechniciansMapErrorBoundary } from "@/features/client-journey/components/technicians-map-error-boundary";
import { DEFAULT_TECHNICIAN_SEARCH_RADIUS_KM } from "@/features/client-journey/lib/technician-search-radius";
import { useSessionStore } from "@/features/auth/store/session";
import { useDeclareHref } from "@/features/client-journey/hooks/use-declare-href";
import { LandingFooter } from "@/features/client-journey/components/landing-footer";

const TechniciansLeafletMap = dynamic(
  () =>
    import("@/features/client-journey/components/technicians-leaflet-map").then(
      (m) => m.TechniciansLeafletMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex h-[min(320px,45vh)] items-center justify-center rounded-[var(--radius-lg)] border border-hairline bg-canvas text-sm text-muted lg:h-[360px]"
        role="status"
      >
        …
      </div>
    ),
  },
);

/** Centre Douala — affichage carte si géoloc refusée. */
const DOUALA_FALLBACK = { lat: 4.0511, lng: 9.7679 } as const;

export function HomeScreen() {
  const t = useTranslations("ClientJourney.home");
  const tAuth = useTranslations("Home");
  const user = useSessionStore((s) => s.user);
  const declareHref = useDeclareHref();
  const reduce = useReducedMotion();
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const queryCoords = coords ?? DOUALA_FALLBACK;
  const radiusKm = DEFAULT_TECHNICIAN_SEARCH_RADIUS_KM;

  const directory = useTechnicianDirectory({ limit: 20 });

  const pageItems = directory.data?.pages[0]?.items ?? [];
  const rankedForMap = techniciansForMap(pageItems, queryCoords);
  const mapItems = rankedForMap;
  const nearby = rankedForMap.filter((tech) => tech.distance_km <= radiusKm);

  const locate = useCallback((options?: { silent?: boolean }) => {
    if (!navigator.geolocation) {
      setCoords({ lat: DOUALA_FALLBACK.lat, lng: DOUALA_FALLBACK.lng });
      return;
    }
    if (!options?.silent) setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoLoading(false);
      },
      () => {
        setCoords({ lat: DOUALA_FALLBACK.lat, lng: DOUALA_FALLBACK.lng });
        setGeoLoading(false);
      },
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 120_000 },
    );
  }, []);

  useEffect(() => {
    locate({ silent: true });
  }, [locate]);

  const fadeUp = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.25, delay },
        };

  const valueCards = [
    {
      id: "verified",
      icon: BadgeCheck,
      titleKey: "valueVerifiedTitle",
      bodyKey: "valueVerifiedBody",
    },
    {
      id: "fast",
      icon: Clock,
      titleKey: "valueFastTitle",
      bodyKey: "valueFastBody",
    },
    {
      id: "secure",
      icon: ShieldCheck,
      titleKey: "valueSecureTitle",
      bodyKey: "valueSecureBody",
    },
  ];

  return (
    <ClientShell layout="landing">
      <section
        aria-labelledby="hero-title"
        className="relative w-full overflow-hidden"
      >
        <div className="landing-hero-min-height relative w-full">
          <Image
            src="/landing/hero-technicien.png"
            alt={t("heroImageAlt")}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-ink-primary/65"
            aria-hidden
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-ink-primary/40 via-ink-primary/55 to-ink-primary/70"
            aria-hidden
          />
          {/* Contenu hero statique : évite mismatch d’hydratation (framer + HMR). */}
          <div className="relative z-10 flex flex-col items-center px-5 py-8 text-center sm:px-8 sm:py-10 lg:absolute lg:inset-0 lg:z-auto lg:justify-center lg:py-16 lg:px-[clamp(1.5rem,6vw,5rem)]">
            <div className="flex w-full max-w-[34rem] flex-col items-center sm:max-w-3xl lg:max-w-5xl xl:max-w-6xl 2xl:max-w-[76rem]">
              <div className="mb-4 lg:hidden">
                <Logo onDark />
              </div>
              <Tag
                tone="neutral"
                className="min-h-8 border-white/25 bg-white/15 px-4 text-sm text-white backdrop-blur-sm lg:text-base"
              >
                {t("heroEyebrow")}
              </Tag>
              <h1
                id="hero-title"
                className="mt-4 w-full text-balance text-3xl font-bold leading-[1.1] text-white sm:mt-5 sm:text-5xl lg:text-[clamp(2.75rem,4.2vw,4.75rem)]"
              >
                {t.rich("heroTitle", {
                  accent: (chunks) => (
                    <span className="text-brand-tint">{chunks}</span>
                  ),
                })}
              </h1>
              <p className="mt-3 w-full text-pretty text-base leading-relaxed text-white/90 sm:mt-4 sm:text-xl lg:text-[clamp(1.125rem,1.6vw,1.625rem)] lg:leading-relaxed">
                {t("heroLead")}
              </p>
              <div className="mt-6 flex w-full flex-col gap-3 sm:mt-8 sm:flex-row sm:justify-center lg:mt-10 lg:gap-4">
                <ButtonLink
                  href={declareHref}
                  fullWidth
                  className="text-base sm:flex-1 sm:max-w-[20rem] lg:max-w-[22rem] lg:min-h-12 lg:text-lg"
                >
                  {t("declareCta")}
                </ButtonLink>
                <ButtonLink
                  href="/techniciens"
                  fullWidth
                  variant="secondary"
                  className="border-white/35 bg-white/10 text-base text-white backdrop-blur-sm hover:bg-white/20 sm:flex-1 sm:max-w-[20rem] lg:max-w-[22rem] lg:min-h-12 lg:text-lg"
                >
                  {t("browseTechniciansCta")}
                </ButtonLink>
              </div>
              {!user ? (
                <div className="mt-4 flex w-full flex-col gap-2 sm:flex-row sm:justify-center lg:hidden">
                  <ButtonLink
                    href="/connexion"
                    fullWidth
                    variant="ghost"
                    className="border border-white/30 text-white hover:bg-white/10 sm:max-w-[11.25rem]"
                  >
                    {tAuth("ctaLogin")}
                  </ButtonLink>
                  <ButtonLink
                    href="/inscription"
                    fullWidth
                    variant="secondary"
                    className="border-white/35 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25 sm:max-w-[11.25rem]"
                  >
                    {tAuth("ctaRegister")}
                  </ButtonLink>
                </div>
              ) : null}
              <p className="mt-4 w-full text-pretty text-sm text-white/80 sm:mt-6 sm:text-lg lg:mt-8 lg:text-xl">
                {t("subtitle")}
              </p>
              <p className="mt-1 hidden w-full text-sm font-medium text-white/70 sm:block lg:text-base">
                {t("heroImageCaption")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="app-page-inset mx-auto flex w-full max-w-lg flex-col gap-10 py-10 lg:max-w-none lg:gap-16 lg:py-12">
        <section aria-labelledby="values-title" className="space-y-6">
          <motion.div {...fadeUp(0)} className="max-w-2xl">
            <h2
              id="values-title"
              className="text-xl font-bold text-ink-primary lg:text-2xl"
            >
              {t("valuesSectionTitle")}
            </h2>
            <p className="mt-2 text-sm text-muted lg:text-base">
              {t("valuesSectionLead")}
            </p>
          </motion.div>
          <ul className="grid gap-4 lg:grid-cols-3">
            {valueCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <motion.li key={card.id} {...fadeUp(index * 0.06)}>
                  <Card className="flex h-full flex-col gap-4 p-5 lg:p-6">
                    <span className="inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] bg-brand-surface text-brand-strong">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-ink-primary">
                        {t(card.titleKey)}
                      </h3>
                      <p className="mt-2 text-sm text-muted">{t(card.bodyKey)}</p>
                    </div>
                  </Card>
                </motion.li>
              );
            })}
          </ul>
        </section>

        <HomeCategoryGrid />

        <section
          aria-labelledby="services-title"
          className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr] lg:items-stretch"
        >
          <motion.div
            {...fadeUp(0)}
            className="relative min-h-[240px] overflow-hidden rounded-[var(--radius-xl)] lg:min-h-[320px]"
          >
            <Image
              src="/landing/service-electricite.jpg"
              alt={t("serviceElectricAlt")}
              fill
              sizes="(max-width: 1024px) 100vw, 480px"
              className="object-cover"
            />
          </motion.div>
          <motion.div {...fadeUp(0.06)} className="flex flex-col justify-center gap-4">
            <h2
              id="services-title"
              className="text-xl font-bold text-ink-primary lg:text-2xl"
            >
              {t("servicesTitle")}
            </h2>
            <p className="text-sm text-muted lg:text-base">{t("servicesLead")}</p>
            <Link
              href={declareHref}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-trust"
            >
              {t("servicesCta")}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </motion.div>
          <motion.div
            {...fadeUp(0.1)}
            className="relative min-h-[200px] overflow-hidden rounded-[var(--radius-xl)] lg:col-span-2 lg:min-h-[280px]"
          >
            <Image
              src="/landing/service-climatisation.jpg"
              alt={t("serviceClimateAlt")}
              fill
              sizes="100vw"
              className="object-cover object-[center_30%]"
            />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-ink-primary/60 to-transparent p-6">
              <p className="max-w-lg text-base font-semibold text-white">
                {t("climateBanner")}
              </p>
            </div>
          </motion.div>
        </section>

        <section aria-labelledby="nearby-title" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="nearby-title"
              className="text-xl font-bold text-ink-primary lg:text-2xl"
            >
              {t("nearbyTechnicians")}
            </h2>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="secondary"
                className="min-h-11 gap-2"
                loading={geoLoading}
                onClick={() => locate()}
              >
                <LocateFixed className="size-4" aria-hidden />
                {t("nearbyMapLocate")}
              </Button>
              <Link href="/techniciens" className="text-sm font-semibold text-trust">
                {t("seeAll")}
              </Link>
            </div>
          </div>
          <p className="text-sm text-muted">{t("nearbyMapLead")}</p>
          {nearby.length === 0 && mapItems.length > 0 ? (
            <p className="text-sm text-muted">{t("nearbyMapFarHint", { km: radiusKm })}</p>
          ) : null}
          <ClientQueryState
            isLoading={directory.isLoading}
            isError={directory.isError}
            isEmpty={pageItems.length === 0}
            emptyTitle={t("noTechnicians")}
            onRetry={() => void directory.refetch()}
          >
            <TechniciansMapErrorBoundary>
              <TechniciansLeafletMap
                userPosition={queryCoords}
                technicians={mapItems}
                labels={{
                  mapAria: t("nearbyMapAria"),
                  youAreHere: t("nearbyMapYou"),
                  viewProfile: t("nearbyMapProfile"),
                  distanceKm: (km) => t("nearbyDistanceKm", { km: km.toFixed(1) }),
                  verified: t("nearbyMapVerified"),
                  rating: (value) => t("nearbyMapRating", { value: value.toFixed(1) }),
                }}
              />
            </TechniciansMapErrorBoundary>
          </ClientQueryState>
        </section>

        <motion.section
          {...fadeUp(0)}
          className="rounded-[var(--radius-xl)] bg-brand-surface px-6 py-8 text-center lg:flex lg:items-center lg:justify-between lg:gap-8 lg:text-left"
        >
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-ink-primary lg:text-xl">
              {t("closingCtaTitle")}
            </h2>
            <p className="text-sm text-muted">{t("closingCtaBody")}</p>
          </div>
          <ButtonLink href={declareHref} className="mt-4 min-w-[200px] lg:mt-0">
            {t("declareCta")}
          </ButtonLink>
        </motion.section>
      </div>
      <LandingFooter />
    </ClientShell>
  );
}
