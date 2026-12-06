"use client";

import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  FileText,
  MapPinned,
  Sparkles,
  Star,
  UserCircle,
  Wallet,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { ButtonLink } from "@/components/ui/button-link";
import { DashboardSection } from "@/components/ui/dashboard-section";
import { DashboardStatCard } from "@/components/ui/dashboard-stat-card";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { Tag } from "@/components/ui/tag";
import { useSessionStore } from "@/features/auth/store/session";
import { useMissionsInfiniteQuery } from "@/features/technician-workspace/hooks/use-missions";
import { useTechnicianProfileQuery } from "@/features/technician-workspace/hooks/use-technician-profile";
import { TechnicianStatusTag } from "./technician-status-tag";
import { TechnicianQueryState } from "./technician-query-state";
import {
  canEditCandidature,
  canReceiveNearby,
  MISSION_ACTIVE,
} from "@/features/technician-workspace/lib/status";
import { cn } from "@/lib/cn";

const ACCOUNT_STATUSES = ["draft", "pending", "validated", "refused", "suspended"] as const;

function accountStatusLabel(
  status: string,
  translate: (key: `statusShort.${(typeof ACCOUNT_STATUSES)[number]}`) => string,
): string {
  if ((ACCOUNT_STATUSES as readonly string[]).includes(status)) {
    return translate(`statusShort.${status as (typeof ACCOUNT_STATUSES)[number]}`);
  }
  return status;
}

function greetingKey(hour: number): "morning" | "afternoon" | "evening" {
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

function QuickActionCard({
  href,
  title,
  description,
  icon: Icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: typeof MapPinned;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex min-h-[88px] flex-col justify-between gap-3 rounded-[var(--radius-xl)] border border-hairline bg-surface p-4",
        "shadow-[var(--shadow-1)] transition-[box-shadow,transform,border-color] duration-200",
        "hover:border-brand/30 hover:shadow-[var(--shadow-2)] motion-safe:hover:-translate-y-0.5",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex size-10 items-center justify-center rounded-[var(--radius-md)] bg-canvas text-trust">
          <Icon className="size-5" aria-hidden />
        </span>
        <ArrowRight
          className="size-4 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-brand-strong"
          aria-hidden
        />
      </div>
      <div>
        <p className="text-sm font-bold text-ink-primary">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>
      </div>
    </Link>
  );
}

export function TechnicianDashboardScreen() {
  const t = useTranslations("Technician.dashboard");
  const reduced = useReducedMotion();
  const profileQ = useTechnicianProfileQuery();
  const missionsQ = useMissionsInfiniteQuery();
  const sessionUser = useSessionStore((s) => s.user);

  const profile = profileQ.data;
  const missions = missionsQ.data?.pages.flatMap((p) => p.items) ?? [];
  const activeMissions = missions.filter((m) => MISSION_ACTIVE.has(m.status));
  const displayName = profile?.display_name ?? sessionUser?.display_name ?? t("fallbackName");
  const greet = t(`greeting.${greetingKey(new Date().getHours())}`, { name: displayName });
  const initial = displayName.slice(0, 1).toUpperCase();

  const secondaryActions = [
    {
      href: "/technicien/profil-public",
      title: t("quickProfile"),
      description: t("quickProfileDesc"),
      icon: UserCircle,
    },
    {
      href: "/technicien/statut",
      title: t("quickStatus"),
      description: t("quickStatusDesc"),
      icon: ClipboardList,
    },
    ...(profile && canEditCandidature(profile.status)
      ? [
          {
            href: "/technicien/candidature",
            title: t("quickApplication"),
            description: t("quickApplicationDesc"),
            icon: FileText,
          },
        ]
      : []),
    ...(profile && canReceiveNearby(profile.status)
      ? [
          {
            href: "/technicien/portefeuille",
            title: t("quickWallet"),
            description: t("quickWalletDesc"),
            icon: Wallet,
          },
        ]
      : []),
  ];

  const fade = reduced
    ? { initial: false, animate: { opacity: 1 } }
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.28, ease: "easeOut" as const },
      };

  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <TechnicianQueryState
        isLoading={profileQ.isLoading}
        isError={profileQ.isError}
        errorMessage={profileQ.error instanceof Error ? profileQ.error.message : undefined}
        onRetry={() => void profileQ.refetch()}
      >
        <motion.div {...fade} className="space-y-8">
          {/* Bandeau héro */}
          <div
            className={cn(
              "relative overflow-hidden rounded-[var(--radius-xl)] border border-hairline",
              "bg-surface shadow-[var(--shadow-2)]",
            )}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-90"
              style={{
                background:
                  "radial-gradient(ellipse 80% 60% at 100% 0%, var(--color-brand-surface), transparent 55%), radial-gradient(ellipse 50% 40% at 0% 100%, var(--color-trust-soft), transparent 50%)",
              }}
              aria-hidden
            />
            <div className="relative grid gap-6 p-6 lg:grid-cols-[1fr_auto] lg:items-center lg:p-8">
              <div className="flex gap-4 sm:gap-5">
                <div
                  className="flex size-14 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-brand-strong text-xl font-bold text-white shadow-[var(--shadow-btn)] sm:size-16 sm:text-2xl"
                  aria-hidden
                >
                  {initial}
                </div>
                <div className="min-w-0 space-y-2">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-strong">
                    <Sparkles className="size-3.5" aria-hidden />
                    {t("eyebrow")}
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
                    {greet}
                  </h1>
                  <p className="max-w-lg text-sm leading-relaxed text-ink-secondary">{t("lead")}</p>
                  {profile ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <TechnicianStatusTag status={profile.status} />
                      {profile.validated_at ? (
                        <span className="text-xs text-muted">
                          {t("validatedSince", {
                            date: new Date(profile.validated_at).toLocaleDateString("fr-FR"),
                          })}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row lg:min-w-[240px] lg:flex-col">
                {profile && canReceiveNearby(profile.status) ? (
                  <ButtonLink href="/technicien/demandes-proches" fullWidth>
                    {t("ctaNearby")}
                  </ButtonLink>
                ) : (
                  <ButtonLink href="/technicien/statut" variant="secondary" fullWidth>
                    {t("ctaStatus")}
                  </ButtonLink>
                )}
                <ButtonLink href="/technicien/missions" variant="secondary" fullWidth>
                  {t("ctaMissions")}
                </ButtonLink>
              </div>
            </div>
          </div>

          {/* KPI */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DashboardStatCard
              label={t("statRating")}
              value={profile ? profile.average_rating.toFixed(1) : "—"}
              hint={t("statRatingHint")}
              icon={<Star className="size-5" aria-hidden />}
            />
            <DashboardStatCard
              label={t("statMissions")}
              value={missionsQ.isLoading ? "…" : String(activeMissions.length)}
              hint={t("statMissionsHint")}
              icon={<Briefcase className="size-5" aria-hidden />}
              accent="trust"
            />
            <DashboardStatCard
              label={t("statExperience")}
              value={profile ? String(profile.years_experience) : "—"}
              hint={t("statExperienceHint")}
              icon={<UserCircle className="size-5" aria-hidden />}
            />
            <DashboardStatCard
              label={t("statAccount")}
              value={profile ? accountStatusLabel(profile.status, t) : "—"}
              hint={t("statAccountHint")}
              icon={<ClipboardList className="size-5" aria-hidden />}
              accent="trust"
            />
          </div>

          <div className="grid gap-8 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,1fr)]">
            <div className="space-y-8">
              <DashboardSection
                title={t("missionsPreviewTitle")}
                description={t("missionsPreviewLead")}
                action={
                  <ButtonLink href="/technicien/missions" variant="ghost" className="min-h-10 text-sm">
                    {t("missionsPreviewAll")}
                  </ButtonLink>
                }
              >
                {missionsQ.isLoading ? (
                  <div className="rounded-[var(--radius-xl)] border border-dashed border-hairline bg-surface/60 p-8 text-center text-sm text-muted">
                    {t("missionsPreviewLoading")}
                  </div>
                ) : activeMissions.length === 0 ? (
                  <div className="rounded-[var(--radius-xl)] border border-hairline bg-surface p-8 text-center shadow-[var(--shadow-1)]">
                    <p className="text-sm font-semibold text-ink-primary">{t("missionsPreviewEmpty")}</p>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-muted">{t("missionsPreviewEmptyHint")}</p>
                    {profile && canReceiveNearby(profile.status) ? (
                      <ButtonLink href="/technicien/demandes-proches" className="mt-5">
                        {t("ctaNearby")}
                      </ButtonLink>
                    ) : null}
                  </div>
                ) : (
                  <ul className="divide-y divide-hairline overflow-hidden rounded-[var(--radius-xl)] border border-hairline bg-surface shadow-[var(--shadow-1)]">
                    {activeMissions.slice(0, 4).map((mission) => (
                      <li key={mission.id}>
                        <Link
                          href={`/technicien/missions/${mission.id}`}
                          className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-canvas"
                        >
                          <MissionRow missionId={mission.id} status={mission.status} t={t} />
                          <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </DashboardSection>

              <DashboardSection title={t("quickTitle")} description={t("quickLead")}>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {secondaryActions.map((action) => (
                    <QuickActionCard key={action.href} {...action} />
                  ))}
                </div>
              </DashboardSection>
            </div>

            <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
              <div className="rounded-[var(--radius-xl)] border border-hairline bg-surface p-5 shadow-[var(--shadow-1)]">
                <h2 className="text-base font-bold text-ink-primary">{t("asideTitle")}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{t("asideBody")}</p>
                <ul className="mt-4 space-y-3">
                  {[t("tip1"), t("tip2"), t("tip3")].map((tip) => (
                    <li key={tip} className="flex gap-3 text-sm text-ink-secondary">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {profile && profile.average_rating >= 4.5 ? (
                <div className="rounded-[var(--radius-xl)] border border-hairline bg-brand-surface/50 p-5">
                  <div className="flex items-center gap-2">
                    <Star className="size-5 text-brand-strong" aria-hidden />
                    <p className="text-sm font-bold text-ink-primary">{t("highlightTitle")}</p>
                  </div>
                  <p className="mt-2 text-sm text-ink-secondary">{t("highlightBody")}</p>
                </div>
              ) : null}

              <LogoutButton className="w-full justify-center lg:hidden" variant="ghost" />
            </aside>
          </div>
        </motion.div>
      </TechnicianQueryState>
    </div>
  );
}

function MissionRow({
  missionId,
  status,
  t,
}: {
  missionId: string;
  status: string;
  t: ReturnType<typeof useTranslations<"Technician.dashboard">>;
}) {
  return (
    <div className="min-w-0 text-left">
      <p className="text-sm font-semibold text-ink-primary">
        {t("missionRowLabel", { id: missionId.slice(0, 8) })}
      </p>
      <Tag tone="brand" className="mt-1">
        {status}
      </Tag>
    </div>
  );
}