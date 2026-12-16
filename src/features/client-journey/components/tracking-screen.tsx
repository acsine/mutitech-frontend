"use client";

import type { ComponentType, ReactNode } from "react";
import { useMemo, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import {
  AlertCircle,
  CalendarClock,
  Camera,
  Check,
  ClipboardCopy,
  ClipboardList,
  MapPin,
  Zap,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { PageTransition } from "@/components/layout/page-transition";
import { ClientQueryState } from "@/features/client-journey/components/client-query-state";
import { ClientShell } from "@/features/client-journey/components/client-shell";
import { TrackingProgress } from "@/features/client-journey/components/tracking-progress";
import { useTrackingQuery } from "@/features/client-journey/hooks/use-tracking-query";
import { useDeclareHref } from "@/features/client-journey/hooks/use-declare-href";
import { PILOT_SPECIALTIES } from "@/lib/referential/pilot-specialties";
import { CAMEROON_CITIES } from "@/lib/referential/cameroon-cities";
import { DECLARATION_SPECIALTY_ICONS } from "@/features/client-journey/lib/declaration-specialty-icons";
import { cn } from "@/lib/cn";
import type { PILOT_SPECIALTIES as PilotSpecialties } from "@/lib/referential/pilot-specialties";

type SpecialtyId = (typeof PilotSpecialties)[number]["id"];

function statusTone(
  status: string,
): "brand" | "trust" | "success" | "warning" | "error" | "neutral" {
  switch (status) {
    case "open":
      return "brand";
    case "matching":
      return "trust";
    case "quote_sent":
      return "success";
    case "expired":
      return "warning";
    case "cancelled":
      return "neutral";
    default:
      return "neutral";
  }
}

export function TrackingScreen({ code }: { code: string }) {
  const t = useTranslations("ClientJourney.tracking");
  const format = useFormatter();
  const trackingQ = useTrackingQuery(code);
  const declareHref = useDeclareHref();
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);

  const data = trackingQ.data;

  const specLabel = useMemo(() => {
    if (!data) return "";
    return (
      PILOT_SPECIALTIES.find((s) => s.id === data.specialty_id)?.label ??
      data.specialty_id
    );
  }, [data]);

  const cityLabel = useMemo(() => {
    const cityId = data?.city_id;
    if (!cityId) return null;
    return CAMEROON_CITIES.find((c) => c.id === cityId)?.name ?? cityId;
  }, [data]);

  const SpecialtyIcon = useMemo(() => {
    if (!data) return ClipboardList;
    const id = data.specialty_id;
    if (id in DECLARATION_SPECIALTY_ICONS) {
      return DECLARATION_SPECIALTY_ICONS[id as SpecialtyId];
    }
    return ClipboardList;
  }, [data]);

  const photosCount = data?.photos_count ?? 0;

  async function copyCode() {
    if (!data?.tracking_code || copying) return;
    setCopying(true);
    try {
      await navigator.clipboard.writeText(data.tracking_code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* presse-papiers indisponible */
    } finally {
      setCopying(false);
    }
  }

  const statusHelp = data
    ? t(`statusHelp.${data.status}`, { default: t("statusHelp.open") })
    : "";

  return (
    <ClientShell>
      <PageTransition>
        <div className="w-full space-y-4 pb-6 pt-1 lg:pb-10">
          <ClientQueryState
            isLoading={trackingQ.isLoading}
            isError={trackingQ.isError}
            errorMessage={
              trackingQ.error instanceof Error ? trackingQ.error.message : undefined
            }
            onRetry={() => trackingQ.refetch()}
          >
            {data ? (
              <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(17.5rem,20rem)] lg:items-start lg:gap-6">
                <Card className="overflow-hidden border border-hairline p-0 shadow-[var(--shadow-2)] lg:min-w-0">
                  <header className="space-y-4 border-b border-hairline bg-brand-surface/60 px-4 py-5 lg:space-y-5 lg:px-8 lg:py-6">
                    <div className="lg:flex lg:items-start lg:justify-between lg:gap-8">
                      <div className="space-y-1 lg:max-w-xl">
                        <h1 className="text-lg font-bold text-ink-primary lg:text-2xl">
                          {t("title")}
                        </h1>
                        <p className="text-sm leading-relaxed text-muted lg:text-base">
                          {t("subtitleRich")}
                        </p>
                      </div>
                      <Tag
                        tone={statusTone(data.status)}
                        className="mt-3 hidden shrink-0 lg:mt-1 lg:inline-flex"
                      >
                        {t(`status.${data.status}`, { default: data.status })}
                      </Tag>
                    </div>

                    <div className="flex items-start justify-between gap-3 lg:gap-6">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-brand-strong text-white shadow-[var(--shadow-1)]">
                          <SpecialtyIcon className="size-5" aria-hidden />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-brand-strong">
                            {specLabel}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">{t("codeLabel")}</p>
                        </div>
                      </div>
                      <Tag
                        tone={statusTone(data.status)}
                        className="shrink-0 lg:hidden"
                      >
                        {t(`status.${data.status}`, { default: data.status })}
                      </Tag>
                    </div>

                    <div
                      className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-hairline bg-surface px-3 py-2.5 shadow-[var(--shadow-1)] lg:px-4 lg:py-3"
                      role="group"
                      aria-label={t("codeLabel")}
                    >
                      <p className="min-w-0 font-mono text-lg font-bold tracking-[0.18em] text-ink-primary sm:text-xl">
                        {data.tracking_code}
                      </p>
                      <Button
                        type="button"
                        variant={copied ? "secondary" : "ghost"}
                        className="min-h-10 shrink-0 gap-1.5 px-3"
                        loading={copying}
                        onClick={() => void copyCode()}
                        aria-label={t("copyCode")}
                      >
                        {copied ? (
                          <Check className="size-4 text-success" aria-hidden />
                        ) : (
                          <ClipboardCopy className="size-4" aria-hidden />
                        )}
                        <span className="text-xs font-semibold">
                          {copied ? t("copiedCode") : t("copyCode")}
                        </span>
                      </Button>
                    </div>
                  </header>

                  <div className="space-y-5 px-4 py-5 lg:space-y-6 lg:px-8 lg:py-7">
                    {data.status === "cancelled" || data.status === "expired" ? (
                      <p
                        className="flex items-start gap-2 rounded-[var(--radius-md)] border border-warning/30 bg-warning-bg px-3 py-3 text-sm text-warning"
                        role="status"
                      >
                        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                        {t(`terminal.${data.status}`)}
                      </p>
                    ) : (
                      <TrackingProgress status={data.status} />
                    )}

                    <p
                      className="rounded-[var(--radius-md)] border-s-4 border-brand-strong bg-canvas px-3 py-3 text-sm leading-relaxed text-ink-secondary"
                      role="status"
                    >
                      {statusHelp}
                    </p>

                    <section aria-labelledby="tracking-details-title">
                      <h2
                        id="tracking-details-title"
                        className="mb-3 text-xs font-bold uppercase tracking-wide text-muted"
                      >
                        {t("detailsTitle")}
                      </h2>
                      <ul className="grid list-none gap-2.5 p-0 sm:grid-cols-2 lg:grid-cols-3">
                        <DetailTile
                          icon={CalendarClock}
                          label={t("createdAt")}
                          value={format.dateTime(new Date(data.created_at), {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        />
                        {data.expires_at ? (
                          <DetailTile
                            icon={CalendarClock}
                            label={t("expiresAt")}
                            value={format.dateTime(new Date(data.expires_at), {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          />
                        ) : null}
                        <DetailTile
                          icon={Zap}
                          label={t("urgencyLabel")}
                          value={
                            <Tag
                              tone={data.urgency === "urgent" ? "warning" : "neutral"}
                            >
                              {data.urgency === "urgent"
                                ? t("urgencyUrgent")
                                : t("urgencyNormal")}
                            </Tag>
                          }
                        />
                        {cityLabel ? (
                          <DetailTile
                            icon={MapPin}
                            label={t("cityLabel")}
                            value={cityLabel}
                          />
                        ) : null}
                        {data.assignment_mode ? (
                          <DetailTile
                            className="sm:col-span-2 lg:col-span-3"
                            label={t("assignmentLabel")}
                            value={
                              data.assignment_mode === "choose"
                                ? t("assignmentChoose")
                                : t("assignmentPlatform")
                            }
                          />
                        ) : null}
                        {photosCount > 0 ? (
                          <DetailTile
                            className="sm:col-span-2 lg:col-span-1"
                            icon={Camera}
                            label={t("photosLabel")}
                            value={t("photosAttached", { count: photosCount })}
                          />
                        ) : null}
                      </ul>
                    </section>

                    <section aria-labelledby="tracking-description-title">
                      <h2
                        id="tracking-description-title"
                        className="text-sm font-bold text-ink-primary"
                      >
                        {t("descriptionTitle")}
                      </h2>
                      <p className="mt-2 whitespace-pre-wrap break-all rounded-[var(--radius-md)] border border-hairline bg-surface px-3 py-3 text-sm leading-relaxed text-ink-secondary">
                        {data.description}
                      </p>
                    </section>
                  </div>
                </Card>

                <Card className="space-y-4 border border-hairline p-4 lg:sticky lg:top-24 lg:self-start lg:p-6">
                  <div>
                    <h2 className="text-base font-bold text-ink-primary lg:text-lg">
                      {t("actionsTitle")}
                    </h2>
                    <p className="mt-1 text-sm text-muted">{t("privacy")}</p>
                  </div>
                  <div className="flex flex-col gap-2 lg:gap-3">
                    <ButtonLink href={declareHref} fullWidth className="lg:min-h-12">
                      {t("ctaDeclare")}
                    </ButtonLink>
                    <ButtonLink
                      href="/accueil"
                      variant="secondary"
                      fullWidth
                      className="lg:min-h-11"
                    >
                      {t("ctaHome")}
                    </ButtonLink>
                    <ButtonLink
                      href="/connexion"
                      variant="ghost"
                      fullWidth
                      className="lg:min-h-11"
                    >
                      {t("ctaLogin")}
                    </ButtonLink>
                  </div>
                </Card>
              </div>
            ) : null}
          </ClientQueryState>
        </div>
      </PageTransition>
    </ClientShell>
  );
}

function DetailTile({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <li
      className={cn(
        "flex gap-3 rounded-[var(--radius-md)] border border-hairline bg-canvas px-3 py-3",
        className,
      )}
    >
      {Icon ? (
        <Icon className="mt-0.5 size-4 shrink-0 text-brand-strong" aria-hidden />
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-muted">{label}</p>
        <div className="mt-1 text-sm font-semibold text-ink-primary">{value}</div>
      </div>
    </li>
  );
}
