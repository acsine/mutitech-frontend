"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useState } from "react";
import {
  formatXaf,
  useAdminWithdrawalDecisionMutation,
  useAdminWithdrawalsQuery,
} from "@/features/payments/hooks/use-wallet";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

export function AdminWithdrawalsScreen() {
  const t = useTranslations("Admin.withdrawals");
  const [status, setStatus] = useState("pending_approval");
  const listQ = useAdminWithdrawalsQuery(status);
  const decision = useAdminWithdrawalDecisionMutation();

  return (
    <AdminLayout>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
        </header>

        <Select
          label={t("filterStatus")}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="pending_approval">{t("statusPending")}</option>
          <option value="processing">{t("statusProcessing")}</option>
          <option value="completed">{t("statusCompleted")}</option>
          <option value="failed">{t("statusFailed")}</option>
          <option value="rejected">{t("statusRejected")}</option>
        </Select>

        <AdminQueryState
          isLoading={listQ.isLoading}
          isFetching={listQ.isFetching}
          isError={listQ.isError}
          onRetry={() => listQ.refetch()}
        >
          <div className="flex flex-col gap-3">
            {listQ.data?.map((row) => (
              <Card key={row.id} className="flex flex-col gap-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-ink-primary">
                      {row.technician_display_name ?? row.wallet_user_id}
                    </p>
                    {row.technician_email ? (
                      <p className="text-[13px] text-muted">{row.technician_email}</p>
                    ) : null}
                  </div>
                  <span className="text-lg font-bold text-ink-primary">
                    {formatXaf(row.amount_xaf)}
                  </span>
                </div>
                <dl className="grid gap-1 text-[13px] sm:grid-cols-2">
                  <div>
                    <dt className="text-muted">{t("currentBalance")}</dt>
                    <dd className="font-semibold">{formatXaf(row.wallet_balance_xaf)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t("debt")}</dt>
                    <dd className="font-semibold">{formatXaf(row.wallet_debt_xaf)}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-muted">{t("destination")}</dt>
                    <dd className="font-semibold">{row.destination}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t("status")}</dt>
                    <dd className="font-semibold uppercase">{row.status}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t("requestedAt")}</dt>
                    <dd>{new Date(row.created_at).toLocaleString("fr-FR")}</dd>
                  </div>
                </dl>
                {row.status === "pending_approval" ? (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      loading={
                        decision.isPending &&
                        decision.variables?.payoutId === row.id &&
                        decision.variables?.decision === "approve"
                      }
                      disabled={decision.isPending}
                      onClick={() =>
                        decision.mutateAsync({ payoutId: row.id, decision: "approve" })
                      }
                    >
                      {t("approve")}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      loading={
                        decision.isPending &&
                        decision.variables?.payoutId === row.id &&
                        decision.variables?.decision === "reject"
                      }
                      disabled={decision.isPending}
                      onClick={() =>
                        decision.mutateAsync({ payoutId: row.id, decision: "reject" })
                      }
                    >
                      {t("reject")}
                    </Button>
                  </div>
                ) : null}
              </Card>
            ))}
            {listQ.data?.length === 0 ? (
              <Card className="p-6 text-center text-sm text-muted">{t("empty")}</Card>
            ) : null}
          </div>
        </AdminQueryState>
      </div>
    </AdminLayout>
  );
}