"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Select } from "@/components/ui/select";
import type { AdminRequestListItem } from "@/features/admin-console/api/parse";
import { useAdminRequestsQuery } from "@/features/admin-console/hooks/use-admin-requests";
import { useSpecialtiesQuery } from "@/features/admin-console/hooks/use-admin-referential";
import { isAdminRole } from "@/features/auth/lib/roles";
import { useSessionStore } from "@/features/auth/store/session";
import { ServiceRequestStatusTag } from "./service-request-status-tag";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

function specialtyLabel(
  id: string,
  map: Map<string, string> | undefined,
): string {
  return map?.get(id) ?? id.slice(0, 8);
}

function statusLabel(status: string, t: (key: string) => string) {
  const map: Record<string, string> = {
    open: t("statusOpen"),
    matching: t("statusMatching"),
    quote_sent: t("statusQuoteSent"),
    cancelled: t("statusCancelled"),
    expired: t("statusExpired"),
  };
  return map[status] ?? status;
}

export function ServiceRequestsListScreen() {
  const t = useTranslations("Admin.requests");
  const canLoad = useSessionStore((s) => isAdminRole(s.user?.role ?? ""));
  const [status, setStatus] = useState("");
  const filters = { status: status || undefined };
  const query = useAdminRequestsQuery(filters, canLoad);
  const specialties = useSpecialtiesQuery();
  const specMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const s of specialties.data ?? []) m.set(s.id, s.label);
    return m;
  }, [specialties.data]);

  const rows = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );

  const columns: DataTableColumn<AdminRequestListItem>[] = [
    {
      id: "tracking",
      header: t("colTracking"),
      accessor: (r) => r.tracking_code,
      sortable: true,
    },
    {
      id: "specialty",
      header: t("colSpecialty"),
      accessor: (r) => specialtyLabel(r.specialty_id, specMap),
      sortable: true,
    },
    {
      id: "status",
      header: t("colStatus"),
      accessor: (r) => statusLabel(r.status, t),
      sortable: true,
      cell: (r) => <ServiceRequestStatusTag status={r.status} />,
    },
    {
      id: "urgency",
      header: t("colUrgency"),
      accessor: (r) => (r.urgency === "urgent" ? t("urgent") : t("normal")),
      sortable: true,
    },
    {
      id: "quotes",
      header: t("colQuotes"),
      accessor: (r) => String(r.quotes_count),
      sortable: true,
      cell: (r) =>
        r.quotes_count > 0 ? (
          <span className="inline-flex min-h-7 items-center rounded-full bg-brand-surface px-2.5 text-xs font-semibold text-brand-strong">
            {t("quotesBadge", { count: r.quotes_count })}
          </span>
        ) : (
          "—"
        ),
    },
    {
      id: "created",
      header: t("colCreated"),
      accessor: (r) => new Date(r.created_at).toLocaleString("fr-FR"),
      sortable: true,
    },
    {
      id: "actions",
      header: t("colActions"),
      accessor: () => "",
      sortable: false,
      cell: (r) => (
        <Link
          href={`/admin/demandes/${r.id}`}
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
          {!query.isLoading && !query.isError && rows.length > 0 ? (
            <p className="text-sm font-semibold text-ink-secondary">
              {t("countShown", { count: rows.length })}
            </p>
          ) : null}
        </header>

        <Card className="grid gap-3 p-4 sm:grid-cols-3">
          <Select
            label={t("filterStatus")}
            value={status}
            allowNone
            noneLabel={t("filterAll")}
            options={[
              { value: "open", label: t("statusOpen") },
              { value: "matching", label: t("statusMatching") },
              { value: "quote_sent", label: t("statusQuoteSent") },
              { value: "cancelled", label: t("statusCancelled") },
              { value: "expired", label: t("statusExpired") },
            ]}
            onValueChange={setStatus}
          />
        </Card>

        <AdminQueryState
          isLoading={query.isLoading}
          isFetching={query.isFetching}
          isError={query.isError}
          isEmpty={!query.isLoading && rows.length === 0}
          emptyTitle={t("emptyTitle")}
          emptyDescription={
            status ? t("emptyDescriptionFiltered") : t("emptyDescription")
          }
          errorMessage={query.error?.message}
          onRetry={() => query.refetch()}
        >
          <DataTable
            rows={rows}
            columns={columns}
            exportFilename="demandes-panne.csv"
            emptyLabel={t("emptyTitle")}
            getRowId={(r) => r.id}
          />
          {query.hasNextPage ? (
            <Button
              type="button"
              variant="secondary"
              loading={query.isFetchingNextPage}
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