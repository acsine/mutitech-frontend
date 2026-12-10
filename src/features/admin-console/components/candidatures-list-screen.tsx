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
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

export function CandidaturesListScreen() {
  const t = useTranslations("Admin.candidatures");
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
    { id: "status", header: t("colStatus"), accessor: (r) => r.status, sortable: true },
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
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">{t("filterAll")}</option>
            <option value="draft">{t("statusDraft")}</option>
            <option value="pending">{t("statusPending")}</option>
            <option value="validated">{t("statusValidated")}</option>
            <option value="refused">{t("statusRefused")}</option>
            <option value="suspended">{t("statusSuspended")}</option>
          </Select>
          <Select
            label={t("filterCity")}
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
          >
            <option value="">{t("filterAll")}</option>
            {(cities.data ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select
            label={t("filterSpecialty")}
            value={specialtyId}
            onChange={(e) => setSpecialtyId(e.target.value)}
          >
            <option value="">{t("filterAll")}</option>
            {(specialties.data ?? []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </Select>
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
