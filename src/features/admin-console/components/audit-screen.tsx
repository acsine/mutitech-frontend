"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import type { AuditItem } from "@/features/admin-console/api/parse";
import { useAuditLogQuery } from "@/features/admin-console/hooks/use-admin-audit";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

export function AuditScreen() {
  const t = useTranslations("Admin.audit");
  const query = useAuditLogQuery();
  const rows = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );

  const columns: DataTableColumn<AuditItem>[] = [
    {
      id: "when",
      header: t("colWhen"),
      accessor: (r) => new Date(r.created_at).toLocaleString("fr-FR"),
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
  ];

  return (
    <AdminLayout>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
          <p className="text-xs text-muted">{t("readOnlyHint")}</p>
        </header>

        <AdminQueryState
          isLoading={query.isLoading}
          isError={query.isError}
          isEmpty={!query.isLoading && rows.length === 0}
          emptyTitle={t("emptyTitle")}
          emptyDescription={t("emptyDescription")}
          errorMessage={query.error?.message}
          onRetry={() => void query.refetch()}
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
      </div>
    </AdminLayout>
  );
}
