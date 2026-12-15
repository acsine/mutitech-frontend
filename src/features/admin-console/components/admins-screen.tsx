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
import type { AdminUserItem } from "@/features/admin-console/api/parse";
import {
  createAdminSchema,
  type CreateAdminValues,
} from "@/features/admin-console/schemas/create-admin.schema";
import {
  useAdminUsersQuery,
  useCreateAdminMutation,
  useResetUserPasswordMutation,
} from "@/features/admin-console/hooks/use-admin-users";
import { useToast } from "@/components/ui/toast";
import { Link } from "@/navigation";
import { AdminPrincipalLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

export function AdminsScreen() {
  const t = useTranslations("Admin.admins");
  const { push: toast } = useToast();
  const mutation = useCreateAdminMutation();
  const resetMutation = useResetUserPasswordMutation();
  const adminsQuery = useAdminUsersQuery({ page: 1, limit: 50, role: "admin" });
  const [createSuccess, setCreateSuccess] = useState(false);
  const [resetUserId, setResetUserId] = useState<string | null>(null);

  const form = useForm<CreateAdminValues>({
    resolver: zodResolver(createAdminSchema),
    defaultValues: { role: "admin_moderator" },
  });

  const rows = adminsQuery.data?.items ?? [];

  const columns: DataTableColumn<AdminUserItem>[] = useMemo(
    () => [
      { id: "email", header: t("colEmail"), accessor: (r) => r.email, sortable: true },
      { id: "role", header: t("colRole"), accessor: (r) => r.role, sortable: true },
      { id: "status", header: t("colStatus"), accessor: (r) => r.status, sortable: true },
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
              {t("viewProfile")}
            </Link>
            <Button
              type="button"
              variant="secondary"
              loading={resetMutation.isPending && resetUserId === r.id}
              disabled={resetMutation.isPending}
              onClick={() => setResetUserId(r.id)}
            >
              {t("resetPassword")}
            </Button>
          </div>
        ),
      },
    ],
    [t, resetMutation.isPending, resetUserId],
  );

  const onSubmit = form.handleSubmit(async (values) => {
    await mutation.mutateAsync(values);
    setCreateSuccess(true);
    form.reset({ role: "admin_moderator", email: "", display_name: "" });
    void adminsQuery.refetch();
  });

  const confirmReset = async () => {
    if (!resetUserId) return;
    try {
      await resetMutation.mutateAsync(resetUserId);
      setResetUserId(null);
      toast(t("resetSuccess"), "success");
    } catch (error) {
      toast((error as Error).message || t("resetError"), "error");
      throw error;
    }
  };

  return (
    <AdminPrincipalLayout>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
        </header>

        {createSuccess ? (
          <p className="rounded-[var(--radius-md)] bg-brand-surface px-4 py-3 text-sm" role="status">
            {t("createSuccess")}
          </p>
        ) : null}
        <Card className="space-y-3 p-4">
          <h2 className="font-semibold">{t("createSection")}</h2>
          <form className="space-y-3" onSubmit={onSubmit} noValidate>
            <Input
              label={t("email")}
              type="email"
              autoComplete="email"
              value={form.watch("email")}
              onChange={(e) =>
                form.setValue("email", e.target.value, { shouldValidate: true })
              }
              error={form.formState.errors.email?.message}
              required
            />
            <Input
              label={t("displayName")}
              value={form.watch("display_name")}
              onChange={(e) =>
                form.setValue("display_name", e.target.value, { shouldValidate: true })
              }
              error={form.formState.errors.display_name?.message}
              required
            />
            <Select
              label={t("role")}
              value={form.watch("role")}
              options={[
                { value: "admin_moderator", label: t("roleModerator") },
                { value: "admin_principal", label: t("rolePrincipal") },
              ]}
              onValueChange={(next) =>
                form.setValue("role", next as CreateAdminValues["role"], {
                  shouldValidate: true,
                })
              }
            />
            <Button type="submit" loading={mutation.isPending} disabled={mutation.isPending}>
              {t("submit")}
            </Button>
          </form>
        </Card>

        <Card className="space-y-3 p-4">
          <h2 className="font-semibold">{t("listSection")}</h2>
          <AdminQueryState
            isLoading={adminsQuery.isLoading}
            isFetching={adminsQuery.isFetching}
            isError={adminsQuery.isError}
            isEmpty={!adminsQuery.isLoading && rows.length === 0}
            emptyTitle={t("emptyTitle")}
            errorMessage={adminsQuery.error?.message}
            onRetry={() => adminsQuery.refetch()}
          >
            <DataTable
              rows={rows}
              columns={columns}
              emptyLabel={t("emptyTitle")}
              exportFilename="administrateurs.csv"
              getRowId={(r) => r.id}
            />
          </AdminQueryState>
        </Card>

        <ConfirmDialog
          open={Boolean(resetUserId)}
          title={t("confirmResetTitle")}
          description={t("confirmResetDescription")}
          confirmLabel={t("confirmResetAction")}
          cancelLabel={t("confirmResetCancel")}
          confirmLoading={resetMutation.isPending}
          onConfirm={confirmReset}
          onCancel={() => setResetUserId(null)}
        />
      </div>
    </AdminPrincipalLayout>
  );
}