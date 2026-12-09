"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tag } from "@/components/ui/tag";
import { ClientShell } from "@/features/client-journey/components/client-shell";
import { ClientQueryState } from "@/features/client-journey/components/client-query-state";
import {
  usePaymentMutations,
  usePaymentQuery,
} from "@/features/client-journey/hooks/use-payment";
import { useClientOnlyAccess } from "@/features/client-journey/hooks/use-client-only-access";
import { clientEnv } from "@/lib/env";
import { PAYMENT_STATUS } from "@/features/client-journey/lib/status";
import { validateChargeAmount } from "@/features/client-journey/lib/labor-payment";

export function PaymentScreen({ requestId }: { requestId: string }) {
  const t = useTranslations("ClientJourney.payment");
  const { canAccess, isSessionPending } = useClientOnlyAccess();
  const paymentQ = usePaymentQuery(requestId, canAccess);
  const { initiate, declareSimple, createPaymentKey } = usePaymentMutations(requestId);
  const [phone, setPhone] = useState("");
  const [chargeAmount, setChargeAmount] = useState("");
  const [amountError, setAmountError] = useState<string | null>(null);
  const [paymentKey, setPaymentKey] = useState<string | null>(null);

  const simpleMode = clientEnv.NEXT_PUBLIC_PAYMENT_SIMPLE_MODE_ENABLED;
  const testModeUi = clientEnv.NEXT_PUBLIC_PAYMENT_TEST_MODE;
  const payment = paymentQ.data;

  const remaining = payment?.remaining_xaf ?? payment?.amount_xaf ?? 0;
  const minCharge = payment?.min_charge_xaf ?? 1;
  const due = payment?.due_xaf || payment?.amount_xaf || 0;
  const paid = payment?.paid_xaf ?? 0;

  useEffect(() => {
    if (remaining > 0) {
      setChargeAmount(String(remaining));
      setPaymentKey(null);
    }
  }, [payment?.id, remaining]);

  const isWaiting =
    payment?.status === PAYMENT_STATUS.awaitingProvider ||
    payment?.status === PAYMENT_STATUS.pending;
  const canPayMore =
    remaining > 0 &&
    payment?.status !== PAYMENT_STATUS.released &&
    !isWaiting;

  return (
    <ClientShell>
      <Header title={t("title")} subtitle={t("subtitle")} />
      <ClientQueryState
        isLoading={isSessionPending || paymentQ.isLoading}
        isError={canAccess && paymentQ.isError && paymentQ.data !== null}
        isEmpty={!paymentQ.isLoading && !paymentQ.data}
        emptyTitle={t("noPaymentYet")}
        errorMessage={
          paymentQ.error instanceof Error ? paymentQ.error.message : undefined
        }
        onRetry={() => void paymentQ.refetch()}
      >
        {payment ? (
          <div className="mt-4 space-y-4">
            {(testModeUi || payment.test_mode) && canPayMore ? (
              <p
                className="rounded-[var(--radius-lg)] border border-warning/40 bg-warning-bg px-4 py-3 text-sm text-ink-primary"
                role="status"
              >
                {t("testModeBanner", {
                  charge: clientEnv.NEXT_PUBLIC_PAYMENT_TEST_CHARGE_XAF,
                  amount: Number.parseInt(chargeAmount, 10) || remaining,
                })}
              </p>
            ) : null}
            <Card className="space-y-2 p-4">
              <Tag tone="trust">
                {t(`status.${payment.status}`, { default: payment.status })}
              </Tag>
              <p className="text-sm text-muted">{t("laborAmountLabel")}</p>
              <p className="text-lg font-bold">
                {t("dueLabel")} : {due} XAF
              </p>
              <p className="text-sm text-muted">
                {t("paidLabel")} : {paid} XAF
              </p>
              <p className="text-sm font-semibold text-ink-primary">
                {t("remainingLabel")} : {remaining} XAF
              </p>
              <p className="text-sm text-muted">{t("mode", { mode: payment.mode })}</p>
              {payment.provider_reference ? (
                <p className="text-xs text-muted">
                  {t("reference", { ref: payment.provider_reference })}
                </p>
              ) : null}
              {isWaiting ? (
                <p className="text-sm text-muted" role="status" aria-live="polite">
                  {t("waiting")}
                </p>
              ) : null}
              {paid > 0 && remaining > 0 ? (
                <p className="text-sm text-success" role="status">
                  {t("partialSuccess", { remaining })}
                </p>
              ) : null}
              {remaining <= 0 &&
              (payment.status === PAYMENT_STATUS.confirmed ||
                payment.status === PAYMENT_STATUS.held ||
                payment.status === PAYMENT_STATUS.released) ? (
                <p className="text-sm text-success" role="status">
                  {t("success")}
                </p>
              ) : null}
              {payment.status === PAYMENT_STATUS.failed ? (
                <p className="text-sm text-error" role="alert">
                  {t("failed")}
                </p>
              ) : null}
              {payment.receipt ? (
                <div className="rounded-button bg-brand-surface p-3 text-xs">
                  <p className="font-semibold">{t("receiptTitle")}</p>
                  <ul className="mt-2 space-y-1">
                    {payment.receipt.lines.map((line) => (
                      <li key={line.label}>
                        {line.label} — {line.amount_xaf} XAF
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Card>
            {(payment.charges ?? []).length > 0 ? (
              <Card className="space-y-2 p-4">
                <p className="text-sm font-semibold">{t("chargesTitle")}</p>
                <ul className="space-y-2">
                  {(payment.charges ?? []).map((charge) => (
                    <li key={charge.id} className="text-sm">
                      <Tag tone="trust">
                        {t(`status.${charge.status}`, { default: charge.status })}
                      </Tag>{" "}
                      {charge.requested_xaf} XAF
                      {charge.booked_xaf > 0 ? (
                        <span className="ml-2 text-xs text-muted">
                          {t("chargeBooked", { value: charge.booked_xaf })}
                        </span>
                      ) : null}
                      {charge.provider_amount_xaf > 0 ? (
                        <span className="ml-2 text-xs text-muted">
                          {t("chargeDebited", { value: charge.provider_amount_xaf })}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </Card>
            ) : (
              <p className="text-sm text-muted">{t("chargesEmpty")}</p>
            )}
            {simpleMode && payment.mode === "simple" ? (
              <Button
                type="button"
                fullWidth
                loading={declareSimple.isPending}
                onClick={() => void declareSimple.mutateAsync(payment.id)}
              >
                {t("declareSimple")}
              </Button>
            ) : null}
            {(!simpleMode || payment.mode !== "simple") && canPayMore ? (
              <Card className="space-y-2 p-4">
                <Input
                  label={t("chargeAmountLabel")}
                  id="charge-amount"
                  inputMode="numeric"
                  value={chargeAmount}
                  hint={t("chargeAmountHint", { min: minCharge })}
                  error={amountError ?? undefined}
                  onChange={(e) => {
                    setChargeAmount(e.target.value);
                    setAmountError(null);
                  }}
                />
                <Input
                  label={t("phoneLabel")}
                  id="momo-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="tel"
                  autoComplete="tel"
                />
                <Button
                  type="button"
                  fullWidth
                  loading={initiate.isPending}
                  onClick={() => {
                    const parsed = Number.parseInt(chargeAmount.replace(/\s/g, ""), 10);
                    if (!validateChargeAmount(parsed, minCharge, remaining)) {
                      setAmountError(t("chargeAmountError", { min: minCharge, max: remaining }));
                      return;
                    }
                    const key = paymentKey ?? createPaymentKey();
                    if (!paymentKey) setPaymentKey(key);
                    void initiate.mutateAsync({
                      paymentId: payment.id,
                      phone: phone || undefined,
                      amountXaf: parsed,
                      idempotencyKey: key,
                    });
                  }}
                >
                  {payment.status === PAYMENT_STATUS.failed ? t("retry") : t("payCta")}
                </Button>
                <p className="text-xs text-muted">{t("idempotencyHint")}</p>
              </Card>
            ) : null}
          </div>
        ) : null}
      </ClientQueryState>
    </ClientShell>
  );
}
