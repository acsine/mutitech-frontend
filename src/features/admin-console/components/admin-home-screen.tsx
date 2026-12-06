"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import {
  Activity,
  ClipboardList,
  Flag,
  Scale,
  Shield,
  Users,
} from "lucide-react";
import { Link } from "@/navigation";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { DashboardStatCard } from "@/components/ui/dashboard-stat-card";
import { useSessionStore } from "@/features/auth/store/session";
import { useKpiLatestQuery } from "@/features/admin-console/hooks/use-admin-kpi";
import { AdminLayout } from "./admin-layout";

export function AdminHomeScreen() {
  const t = useTranslations("Admin.home");
  const user = useSessionStore((s) => s.user);
  const reducedMotion = useReducedMotion();
  const kpiQ = useKpiLatestQuery();

  const metrics = kpiQ.data?.metrics;

  const modules = [
    {
      href: "/admin/candidatures",
      title: t("candidatures"),
      body: t("candidaturesHint"),
      icon: Shield,
    },
    {
      href: "/admin/demandes",
      title: t("requests"),
      body: t("requestsHint"),
      icon: ClipboardList,
    },
    { href: "/admin/utilisateurs", title: t("users"), body: t("usersHint"), icon: Users },
    { href: "/admin/litiges", title: t("disputes"), body: t("disputesHint"), icon: Scale },
    { href: "/admin/kpi", title: t("kpi"), body: t("kpiHint"), icon: Activity },
    {
      href: "/admin/moderation",
      title: t("moderation"),
      body: t("moderationHint"),
      icon: Flag,
    },
  ];

  const displayName = user?.display_name ?? t("fallbackAdmin");

  return (
    <AdminLayout>
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.25 }}
        className="mx-auto w-full max-w-7xl space-y-6"
      >
        <Card className="border-hairline bg-linear-to-br from-trust-soft/80 via-surface to-surface p-6 lg:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-trust">{t("eyebrow")}</p>
              <h1 className="text-2xl font-bold text-ink-primary lg:text-3xl">
                {t("welcome", { name: displayName })}
              </h1>
              <p className="max-w-2xl text-sm text-muted">{t("subtitle")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href="/admin/candidatures">{t("ctaCandidatures")}</ButtonLink>
              <ButtonLink href="/admin/kpi" variant="secondary">
                {t("ctaKpi")}
              </ButtonLink>
            </div>
          </div>
        </Card>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatCard
            label={t("kpiTech")}
            value={metrics?.technicians_registered ?? "—"}
            hint={t("kpiTechHint")}
          />
          <DashboardStatCard
            label={t("kpiValidated")}
            value={
              metrics?.technicians_validated_share_pct != null
                ? `${metrics.technicians_validated_share_pct}%`
                : "—"
            }
            hint={t("kpiValidatedHint")}
          />
          <DashboardStatCard
            label={t("kpiMissions")}
            value={
              metrics?.missions_served_rate_pct != null
                ? `${metrics.missions_served_rate_pct}%`
                : "—"
            }
            hint={t("kpiMissionsHint")}
          />
          <DashboardStatCard
            label={t("kpiRating")}
            value={
              metrics?.average_mission_rating != null
                ? String(metrics.average_mission_rating)
                : "—"
            }
            hint={t("kpiRatingHint")}
          />
        </div>

        <section>
          <h2 className="mb-3 text-base font-bold text-ink-primary">{t("modulesTitle")}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((mod) => {
              const Icon = mod.icon;
              return (
                <Card key={mod.href} className="flex flex-col gap-3 p-5">
                  <div className="flex items-center gap-2">
                    <span className="flex size-9 items-center justify-center rounded-full bg-canvas text-trust">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <h3 className="text-base font-semibold text-ink-primary">{mod.title}</h3>
                  </div>
                  <p className="flex-1 text-sm text-muted">{mod.body}</p>
                  <Link
                    href={mod.href}
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-strong underline-offset-4 hover:underline"
                  >
                    {t("open")}
                  </Link>
                </Card>
              );
            })}
          </div>
        </section>
      </motion.div>
    </AdminLayout>
  );
}