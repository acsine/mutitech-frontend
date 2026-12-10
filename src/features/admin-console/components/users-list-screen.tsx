"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { AdminUserItem } from "@/features/admin-console/api/parse";
import {
  useAdminUsersQuery,
  useUpdateUserStatusMutation,
} from "@/features/admin-console/hooks/use-admin-users";
import {
  userStatusSchema,
  type UserStatusValues,
} from "@/features/admin-console/schemas/user-status.schema";
import { Link } from "@/navigation";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

export function UsersListScreen() {
  const t = useTranslations("Admin.users");
  const [page, setPage] = useState(1);
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUserItem | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const query = useAdminUsersQuery({
    page,
    limit: 20,
    role: role || undefined,
    status: status || undefined,
    search: search || undefined,
  });
  const mutation = useUpdateUserStatusMutation();

  const form = useForm<UserStatusValues>({
    resolver: zodResolver(userStatusSchema),
    defaultValues: { status: "suspended", reason_code: "admin_manual", reason: "" },
  });

  const rows = query.data?.items ?? [];

  const columns: DataTableColumn<AdminUserItem>[] = useMemo(
    () => [
      {
        id: "name",
        header: t("colName"),
        accessor: (r) => r.display_name,
        sortable: true,
      },
      { id: "email", header: t("colEmail"), accessor: (r) => r.email, sortable: true },
      { id: "role", header: t("colRole"), accessor: (r) => r.role, sortable: true },
      {
        id: "status",
        header: t("colStatus"),
        accessor: (r) => r.status,
        sortable: true,
      },
      {
        id: "actions",
        header: t("colActions"),
        accessor: () => "",
        cell: (r) => (
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/admin/utilisateurs/${r.id}`}
              className="inline-flex min-h-10 items-center rounded-[var(--radius-md)] border border-hairline px-3 text-sm font-semibold text-brand-strong"
            >
              {t("viewDetail")}
            </Link>
            <Button type="button" variant="secondary" onClick={() => setSelectedUser(r)}>
              {t("manageStatus")}
            </Button>
          </div>
        ),
      },
    ],
    [t],
  );

  const submitStatus = form.handleSubmit(() => {
    setConfirmOpen(true);
  });

  const applyStatus = async () => {
    if (!selectedUser) return;
    const values = form.getValues();
    const parsed = userStatusSchema.safeParse(values);
    if (!parsed.success) return;
    await mutation.mutateAsync({ userId: selectedUser.id, body: parsed.data });
    setConfirmOpen(false);
    setSelectedUser(null);
    form.reset();
  };

  return (
    <AdminLayout>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
        </header>

        <Card className="grid gap-3 p-4 md:grid-cols-4">
          <Input
            label={t("search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            label={t("filterRole")}
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="">{t("filterAll")}</option>
            <option value="client">client</option>
            <option value="technician">technician</option>
            <option value="admin_moderator">admin_moderator</option>
          </Select>
          <Select
            label={t("filterStatus")}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">{t("filterAll")}</option>
            <option value="active">active</option>
            <option value="suspended">suspended</option>
          </Select>
          <Button type="button" className="self-end" onClick={() => setPage(1)}>
            {t("applyFilters")}
          </Button>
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
            exportFilename="utilisateurs.csv"
            emptyLabel={t("emptyTitle")}
            getRowId={(r) => r.id}
          />
          <div className="mt-4 flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              {t("prevPage")}
            </Button>
            <p className="text-sm text-muted">
              {t("pageInfo", { page, pages: query.data?.pages ?? 1 })}
            </p>
            <Button
              type="button"
              variant="secondary"
              disabled={!query.data || page >= query.data.pages}
              onClick={() => setPage((p) => p + 1)}
            >
              {t("nextPage")}
            </Button>
          </div>
        </AdminQueryState>

        {selectedUser ? (
          <Card className="space-y-3 p-4">
            <h2 className="font-semibold">
              {t("statusPanel", { name: selectedUser.display_name })}
            </h2>
            <form className="space-y-3" onSubmit={submitStatus}>
              <Select
                label={t("statusLabel")}
                value={form.watch("status")}
                onChange={(e) =>
                  form.setValue(
                    "status",
                    e.target.value as UserStatusValues["status"],
                    {
                      shouldValidate: true,
                    },
                  )
                }
              >
                <option value="active">{t("statusActive")}</option>
                <option value="suspended">{t("statusSuspended")}</option>
              </Select>
              <Textarea
                label={t("reasonLabel")}
                value={form.watch("reason")}
                onChange={(e) =>
                  form.setValue("reason", e.target.value, { shouldValidate: true })
                }
                error={form.formState.errors.reason?.message}
                rows={3}
                required
              />
              <Button type="submit" loading={mutation.isPending} disabled={mutation.isPending}>
                {t("saveStatus")}
              </Button>
            </form>
          </Card>
        ) : null}

        <ConfirmDialog
          open={confirmOpen}
          title={t("confirmTitle")}
          description={t("confirmDescription")}
          confirmLabel={t("confirmAction")}
          cancelLabel={t("confirmCancel")}
          confirmLoading={mutation.isPending}
          onConfirm={applyStatus}
          onCancel={() => setConfirmOpen(false)}
        />
      </div>
    </AdminLayout>
  );
}
