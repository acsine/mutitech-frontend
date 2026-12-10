"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import type { AuditItem } from "@/features/admin-console/api/parse";
import { useAuditLogQuery } from "@/features/admin-console/hooks/use-admin-audit";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

export function AuditScreen() {
  const t = useTranslations("Admin.audit");
  const query = useAuditLogQuery();
  const [actionFilter, setActionFilter] = useState("");
  const [resourceFilter, setResourceFilter] = useState("");
  const [selected, setSelected] = useState<AuditItem | null>(null);

  const allRows = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );

  const actionOptions = useMemo(
    () => [...new Set(allRows.map((r) => r.action))].sort(),
    [allRows],
  );
  const resourceOptions = useMemo(
    () => [...new Set(allRows.map((r) => r.resource_type))].sort(),
    [allRows],
  );

  const rows = useMemo(
    () =>
      allRows.filter((r) => {
        if (actionFilter && r.action !== actionFilter) return false;
        if (resourceFilter && r.resource_type !== resourceFilter) return false;
        return true;
      }),
    [actionFilter, allRows, resourceFilter],
  );

  const columns: DataTableColumn<AuditItem>[] = [
    {
      id: "when",
      header: t("colWhen"),
      accessor: (r) => new Date(r.created_at).toLocaleString("fr-FR"),
      sortable: true,
    },
    {
      id: "actor",
      header: t("colActor"),
      accessor: (r) => r.actor_email ?? r.actor_user_id ?? "—",
      sortable: true,
    },
    { id: "action", header: t("colAction"), accessor: (r) => r.action, sortable: true },
    {
      id: "resource",
      header: t("colResource"),
      accessor: (r) => r.resource_type,
      sortable: true,
    },
    {
      id: "reason",
      header: t("colReason"),
      accessor: (r) => r.reason ?? "—",
      sortable: false,
    },
    {
      id: "detail",
      header: "",
      accessor: () => "",
      cell: (r) => (
        <Button type="button" variant="secondary" onClick={() => setSelected(r)}>
          {t("detailTitle")}
        </Button>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
          <p className="text-xs text-muted">{t("readOnlyHint")}</p>
        </header>

        <Card className="grid gap-3 p-4 md:grid-cols-2">
          <Select
            label={t("filterAction")}
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
          >
            <option value="">{t("filterAll")}</option>
            {actionOptions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </Select>
          <Select
            label={t("filterResource")}
            value={resourceFilter}
            onChange={(e) => setResourceFilter(e.target.value)}
          >
            <option value="">{t("filterAll")}</option>
            {resourceOptions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </Card>

        <AdminQueryState
          isLoading={query.isLoading}
          isFetching={query.isFetching}
          isError={query.isError}
          isEmpty={!query.isLoading && !query.isError && rows.length === 0}
          emptyTitle={t("emptyTitle")}
          emptyDescription={t("emptyDescription")}
          errorMessage={query.error?.message}
          onRetry={() => query.refetch()}
        >
          <DataTable
            rows={rows}
            columns={columns}
            exportFilename="journal-audit.csv"
            emptyLabel={t("emptyTitle")}
            getRowId={(r) => r.id}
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

        {selected ? (
          <Card className="space-y-2 p-4">
            <h2 className="font-semibold">{t("detailTitle")}</h2>
            <p className="text-sm">
              <span className="font-medium">{t("metadata")}</span>
            </p>
            <pre className="max-h-64 overflow-auto rounded-[var(--radius-md)] bg-canvas p-3 text-xs">
              {JSON.stringify(selected.metadata_json ?? {}, null, 2)}
            </pre>
            <Button type="button" variant="secondary" onClick={() => setSelected(null)}>
              {t("closeDetail")}
            </Button>
          </Card>
        ) : null}
      </div>
    </AdminLayout>
  );
}