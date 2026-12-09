"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatXaf,
  useMyWithdrawalsQuery,
  useRequestWithdrawalMutation,
  useWalletQuery,
  useWalletTransactionsQuery,
} from "@/features/payments/hooks/use-wallet";

const WITHDRAWAL_STATUS_KEYS = [
  "pending_approval",
  "processing",
  "completed",
  "failed",
  "rejected",
] as const;

function withdrawalStatusLabel(
  status: string,
  t: ReturnType<typeof useTranslations<"Technician.wallet">>,
): string {
  if ((WITHDRAWAL_STATUS_KEYS as readonly string[]).includes(status)) {
    return t(`withdrawalStatus.${status}` as "withdrawalStatus.pending_approval");
  }
  return status;
}

export function TechnicianWalletScreen() {
  const t = useTranslations("Technician.wallet");
  const walletQ = useWalletQuery();
  const withdrawalsQ = useMyWithdrawalsQuery();
  const txQ = useWalletTransactionsQuery();
  const requestWithdrawal = useRequestWithdrawalMutation();

  const [amount, setAmount] = useState("");
  const [destination, setDestination] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const wallet = walletQ.data;
  const commissionPercent = wallet ? (wallet.commission_bps / 100).toFixed(1) : "—";

  const submitWithdrawal = async () => {
    setFormError(null);
    const amount_xaf = Number(amount.replace(/\s/g, ""));
    if (!Number.isFinite(amount_xaf) || amount_xaf < 1) {
      setFormError(t("errors.amount"));
      return;
    }
    if (!destination.trim()) {
      setFormError(t("errors.destination"));
      return;
    }
    try {
      await requestWithdrawal.mutateAsync({
        amount_xaf,
        destination: destination.trim(),
      });
      setAmount("");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t("errors.generic"));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Header title={t("title")} subtitle={t("subtitle")} />

      {walletQ.isLoading ? (
        <Skeleton className="h-32 w-full rounded-card" />
      ) : wallet ? (
        <Card className="flex flex-col gap-2 p-5">
          <p className="text-sm text-muted">{t("balanceLabel")}</p>
          <p className="text-3xl font-bold text-ink-primary">{formatXaf(wallet.balance_xaf)}</p>
          {wallet.held_xaf > 0 ? (
            <p className="text-[13px] text-muted">
              {t("heldLabel")} : {formatXaf(wallet.held_xaf)}
            </p>
          ) : null}
          <p className="text-[13px] text-muted">
            {t("commissionHint", { percent: commissionPercent })}
          </p>
          {wallet.debt_xaf > 0 ? (
            <p className="text-[13px] text-warning">
              {t("debt", { amount: formatXaf(wallet.debt_xaf) })}
            </p>
          ) : null}
          {wallet.suspended ? (
            <p className="text-[13px] font-semibold text-error" role="alert">
              {t("suspended")}
            </p>
          ) : null}
        </Card>
      ) : null}

      <Card className="flex flex-col gap-3 p-5">
        <h2 className="text-sm font-semibold text-ink-primary">{t("withdrawTitle")}</h2>
        <p className="text-[13px] text-muted">{t("withdrawLead")}</p>
        <Input
          label={t("amountLabel")}
          name="withdraw-amount"
          inputMode="numeric"
          value={amount}
          disabled={wallet?.suspended}
          hint={
            wallet
              ? t("minAmount", { amount: formatXaf(wallet.min_withdrawal_xaf) })
              : undefined
          }
          onChange={(e) => setAmount(e.target.value)}
        />
        <Input
          label={t("destinationLabel")}
          name="withdraw-destination"
          inputMode="tel"
          autoComplete="tel"
          value={destination}
          disabled={wallet?.suspended}
          hint={t("destinationHint")}
          onChange={(e) => setDestination(e.target.value)}
        />
        {formError ? (
          <p className="text-[13px] text-error" role="alert">
            {formError}
          </p>
        ) : null}
        <Button
          type="button"
          loading={requestWithdrawal.isPending}
          disabled={wallet?.suspended}
          onClick={() => void submitWithdrawal()}
        >
          {t("withdrawSubmit")}
        </Button>
      </Card>

      <Card className="flex flex-col gap-3 p-5">
        <h2 className="text-sm font-semibold text-ink-primary">{t("withdrawalsHistory")}</h2>
        {withdrawalsQ.isLoading ? (
          <Skeleton className="h-20 w-full rounded-card" />
        ) : withdrawalsQ.data?.length ? (
          <ul className="divide-y divide-hairline text-sm">
            {withdrawalsQ.data.map((row) => (
              <li key={row.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-ink-primary">
                    {formatXaf(row.amount_xaf)}
                  </span>
                  <span className="text-[12px] font-semibold uppercase text-muted">
                    {withdrawalStatusLabel(row.status, t)}
                  </span>
                </div>
                <span className="text-[12px] text-muted">{row.destination}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title={t("emptyWithdrawals")} description="" />
        )}
      </Card>

      <Card className="flex flex-col gap-3 p-5">
        <h2 className="text-sm font-semibold text-ink-primary">{t("ledgerTitle")}</h2>
        <p className="text-[13px] text-muted">{t("ledgerLead")}</p>
        {txQ.isLoading ? (
          <Skeleton className="h-24 w-full rounded-card" />
        ) : txQ.data?.length ? (
          <ul className="divide-y divide-hairline text-sm">
            {txQ.data.map((row) => (
              <li key={row.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={
                      row.amount_xaf >= 0 ? "font-semibold text-success" : "font-semibold text-ink-primary"
                    }
                  >
                    {formatXaf(row.amount_xaf)}
                  </span>
                  <span className="text-[12px] text-muted">
                    {new Date(row.created_at).toLocaleString("fr-FR")}
                  </span>
                </div>
                <span className="text-[12px] text-muted">
                  {row.description ?? row.reference}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title={t("emptyLedger")} description="" />
        )}
      </Card>
    </div>
  );
}