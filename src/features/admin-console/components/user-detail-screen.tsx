"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useAdminUserDetailQuery,
  useResetUserPasswordMutation,
  useUpdateUserStatusMutation,
} from "@/features/admin-console/hooks/use-admin-users";
import {
  userStatusSchema,
  type UserStatusValues,
} from "@/features/admin-console/schemas/user-status.schema";
import { useToast } from "@/components/ui/toast";
import { Link } from "@/navigation";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

function formatWhen(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("fr-FR");
}

export function UserDetailScreen({ userId }: { userId: string }) {
  const t = useTranslations("Admin.userDetail");
  const { push: toast } = useToast();
  const query = useAdminUserDetailQuery(userId);
  const statusMutation = useUpdateUserStatusMutation();
  const resetMutation = useResetUserPasswordMutation();

  const [confirmStatusOpen, setConfirmStatusOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const form = useForm<UserStatusValues>({
    resolver: zodResolver(userStatusSchema),
    defaultValues: { status: "active", reason_code: "admin_manual", reason: "" },
  });

  const user = query.data;

  const submitStatus = form.handleSubmit(() => setConfirmStatusOpen(true));

  const applyStatus = async () => {
    if (!user) return;
    const values = form.getValues();
    const parsed = userStatusSchema.safeParse(values);
    if (!parsed.success) return;
    await statusMutation.mutateAsync({ userId: user.id, body: parsed.data });
    setConfirmStatusOpen(false);
    void query.refetch();
  };

  const applyReset = async () => {
    if (!user) return;
    try {
      await resetMutation.mutateAsync(user.id);
      setConfirmResetOpen(false);
      toast(t("resetSuccess"), "success");
    } catch (error) {
      toast((error as Error).message || t("resetError"), "error");
      throw error;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-4">
        <p className="text-sm">
          <Link href="/admin/utilisateurs" className="font-semibold text-brand-strong">
            {t("backToList")}
          </Link>
        </p>

        <AdminQueryState
          isLoading={query.isLoading}
          isFetching={query.isFetching}
          isError={query.isError}
          errorMessage={query.error?.message}
          onRetry={() => query.refetch()}
        >
          {user ? (
            <>
              <header>
                <h1 className="text-xl font-bold">{user.display_name}</h1>
                <p className="text-sm text-muted">{user.email}</p>
              </header>

              <Card className="grid gap-3 p-4 sm:grid-cols-2">
                <DetailRow label={t("role")} value={user.role} />
                <DetailRow label={t("status")} value={user.status} />
                <DetailRow label={t("city")} value={user.city ?? "—"} />
                <DetailRow label={t("district")} value={user.district ?? "—"} />
                <DetailRow label={t("createdAt")} value={formatWhen(user.created_at)} />
                <DetailRow label={t("lastLogin")} value={formatWhen(user.last_login_at)} />
                <DetailRow
                  label={t("emailVerified")}
                  value={formatWhen(user.email_verified_at)}
                />
                <DetailRow
                  label={t("sessions")}
                  value={String(user.active_sessions_count)}
                />
                <DetailRow
                  label={t("mustChangePassword")}
                  value={user.must_change_password ? t("yes") : t("no")}
                />
                {user.status_reason ? (
                  <div className="sm:col-span-2">
                    <DetailRow label={t("statusReason")} value={user.status_reason} />
                  </div>
                ) : null}
                {user.role === "technician" ? (
                  <>
                    <DetailRow
                      label={t("techProfileStatus")}
                      value={user.technician_profile_status ?? "—"}
                    />
                    <div className="flex items-end">
                      <ButtonLink
                        href={`/admin/candidatures/${user.id}`}
                        label={t("viewCandidature")}
                      />
                    </div>
                  </>
                ) : null}
              </Card>

              <Card className="space-y-3 p-4">
                <h2 className="font-semibold">{t("actionsTitle")}</h2>
                <Button
                  type="button"
                  variant="secondary"
                  loading={resetMutation.isPending}
                  disabled={resetMutation.isPending}
                  onClick={() => setConfirmResetOpen(true)}
                >
                  {t("resetPassword")}
                </Button>
              </Card>

              <Card className="space-y-3 p-4">
                <h2 className="font-semibold">{t("statusTitle")}</h2>
                <form className="space-y-3" onSubmit={submitStatus}>
                  <Select
                    label={t("statusLabel")}
                    value={form.watch("status")}
                    onChange={(e) =>
                      form.setValue(
                        "status",
                        e.target.value as UserStatusValues["status"],
                        { shouldValidate: true },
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
                  <Button
                    type="submit"
                    loading={statusMutation.isPending}
                    disabled={statusMutation.isPending}
                  >
                    {t("saveStatus")}
                  </Button>
                </form>
              </Card>
            </>
          ) : null}
        </AdminQueryState>

        <ConfirmDialog
          open={confirmStatusOpen}
          title={t("confirmStatusTitle")}
          description={t("confirmStatusDescription")}
          confirmLabel={t("confirmAction")}
          cancelLabel={t("confirmCancel")}
          confirmLoading={statusMutation.isPending}
          onConfirm={applyStatus}
          onCancel={() => setConfirmStatusOpen(false)}
        />
        <ConfirmDialog
          open={confirmResetOpen}
          title={t("confirmResetTitle")}
          description={t("confirmResetDescription")}
          confirmLabel={t("confirmAction")}
          cancelLabel={t("confirmCancel")}
          confirmLoading={resetMutation.isPending}
          onConfirm={applyReset}
          onCancel={() => setConfirmResetOpen(false)}
        />
      </div>
    </AdminLayout>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="text-sm font-semibold text-ink-primary">{value}</p>
    </div>
  );
}

function ButtonLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center rounded-[var(--radius-md)] border border-hairline px-4 text-sm font-semibold text-brand-strong"
    >
      {label}
    </Link>
  );
}