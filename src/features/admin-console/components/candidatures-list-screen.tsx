"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Select } from "@/components/ui/select";
import type { CandidatureItem } from "@/features/admin-console/api/parse";
import { useCandidaturesQuery } from "@/features/admin-console/hooks/use-admin-candidatures";
import {
  useCitiesQuery,
  useSpecialtiesQuery,
} from "@/features/admin-console/hooks/use-admin-referential";
import type { TechStatus } from "@/features/technician-workspace/lib/status";
import { CandidatureStatusTag } from "./candidature-status-tag";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

export function CandidaturesListScreen() {
  const t = useTranslations("Admin.candidatures");
  const tStatus = useTranslations("Admin.candidatures.statusLabels");
  const [status, setStatus] = useState("");
  const [cityId, setCityId] = useState("");
  const [specialtyId, setSpecialtyId] = useState("");
  const filters = {
    status: status || undefined,
    city_id: cityId || undefined,
    specialty_id: specialtyId || undefined,
  };
  const query = useCandidaturesQuery(filters);
  const cities = useCitiesQuery();
  const specialties = useSpecialtiesQuery();

  const rows = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );

  const columns: DataTableColumn<CandidatureItem>[] = [
    {
      id: "name",
      header: t("colName"),
      accessor: (r) => r.display_name,
      sortable: true,
    },
    {
      id: "status",
      header: t("colStatus"),
      accessor: (r) => tStatus(r.status as TechStatus, { default: r.status }),
      sortable: true,
      cell: (r) => <CandidatureStatusTag status={r.status} />,
    },
    {
      id: "submitted",
      header: t("colSubmitted"),
      accessor: (r) =>
        r.submitted_at ? new Date(r.submitted_at).toLocaleString("fr-FR") : "—",
      sortable: true,
    },
    {
      id: "experience",
      header: t("colExperience"),
      accessor: (r) => String(r.years_experience),
      sortable: true,
    },
    {
      id: "actions",
      header: t("colActions"),
      accessor: () => "",
      sortable: false,
      cell: (r) => (
        <Link
          href={`/admin/candidatures/${r.user_id}`}
          className="font-semibold text-brand-strong underline-offset-4 hover:underline"
        >
          {t("openDetail")}
        </Link>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
        </header>

        <Card className="grid gap-3 p-4 sm:grid-cols-3">
          <Select
            label={t("filterStatus")}
            value={status}
            allowNone
            noneLabel={t("filterAll")}
            options={[
              { value: "draft", label: t("statusDraft") },
              { value: "pending", label: t("statusPending") },
              { value: "validated", label: t("statusValidated") },
              { value: "refused", label: t("statusRefused") },
              { value: "suspended", label: t("statusSuspended") },
            ]}
            onValueChange={setStatus}
          />
          <Select
            label={t("filterCity")}
            value={cityId}
            allowNone
            noneLabel={t("filterAll")}
            options={(cities.data ?? []).map((c) => ({
              value: c.id,
              label: c.name,
            }))}
            onValueChange={setCityId}
          />
          <Select
            label={t("filterSpecialty")}
            value={specialtyId}
            allowNone
            noneLabel={t("filterAll")}
            options={(specialties.data ?? []).map((s) => ({
              value: s.id,
              label: s.label,
            }))}
            onValueChange={setSpecialtyId}
          />
        </Card>

        <AdminQueryState
          isLoading={query.isLoading}
          isFetching={query.isFetching}
          isError={query.isError}
          isEmpty={!query.isLoading && rows.length === 0}
          emptyTitle={t("emptyTitle")}
          emptyDescription={t("emptyDescription")}
          errorMessage={query.error?.message}
          onRetry={() => query.refetch()}
        >
          <DataTable
            rows={rows}
            columns={columns}
            exportFilename="candidatures.csv"
            emptyLabel={t("emptyTitle")}
            getRowId={(r) => r.user_id}
          />
          {query.hasNextPage ? (
            <Button
              type="button"
              variant="secondary"
              className="mt-3 w-full"
              loading={query.isFetchingNextPage}
              disabled={query.isFetchingNextPage}
              onClick={() => void query.fetchNextPage()}
            >
              {t("loadMore")}
            </Button>
          ) : null}
        </AdminQueryState>
      </div>
    </AdminLayout>
  );
}
