"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";
import { useKpiLatestQuery } from "@/features/admin-console/hooks/use-admin-kpi";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

const KPI_LABELS: Record<string, string> = {
  technicians_registered: "Techniciens inscrits",
  technicians_validated_share_pct: "Part validée (%)",
  missions_served_rate_pct: "Missions servies (%)",
  dispute_rate_pct: "Taux de litiges (%)",
  payments_success_rate_pct: "Paiements réussis (%)",
  average_mission_rating: "Note moyenne",
};

export function KpiDashboardScreen() {
  const t = useTranslations("Admin.kpi");
  const reducedMotion = useReducedMotion();
  const query = useKpiLatestQuery();

  const chartData = useMemo(() => {
    if (!query.data) return [];
    return Object.entries(query.data.metrics)
      .filter(([key]) => KPI_LABELS[key])
      .map(([key, value]) => ({
        key,
        label: KPI_LABELS[key] ?? key,
        value,
      }));
  }, [query.data]);

  return (
    <AdminLayout>
      <p className="mb-4 text-sm text-muted sr-only">{t("chartDescription")}</p>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
          {query.data ? (
            <p className="text-xs text-muted">
              {t("snapshot", {
                date: new Date(query.data.snapshot_date).toLocaleDateString("fr-FR"),
              })}
            </p>
          ) : null}
        </header>

        <AdminQueryState
          isLoading={query.isLoading}
          isFetching={query.isFetching}
          isError={query.isError}
          isEmpty={!query.isLoading && query.data === null}
          emptyTitle={t("emptyTitle")}
          emptyDescription={t("emptyDescription")}
          errorMessage={query.error?.message}
          onRetry={() => query.refetch()}
        >
          {query.data ? (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.25 }}
            >
              <Card className="h-80 p-4" role="img" aria-label={t("chartAria")}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ left: 8, right: 8 }}>
                    <CartesianGrid stroke="var(--color-hairline)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11 }}
                      interval={0}
                      angle={-20}
                      textAnchor="end"
                      height={70}
                    />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(value) => [String(value ?? 0), t("value")]}
                      labelFormatter={(label) => String(label)}
                    />
                    <Bar
                      dataKey="value"
                      fill="var(--color-brand-strong)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              <dl className="mt-4 grid gap-2 sm:grid-cols-2">
                {chartData.map((row) => (
                  <motion.div
                    key={row.key}
                    className="rounded-[var(--radius-md)] border border-hairline bg-surface px-3 py-2"
                    initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <dt className="text-xs text-muted">{row.label}</dt>
                    <dd className="text-lg font-bold text-foreground">{row.value}</dd>
                  </motion.div>
                ))}
              </dl>
            </motion.div>
          ) : null}
        </AdminQueryState>
      </div>
    </AdminLayout>
  );
}
