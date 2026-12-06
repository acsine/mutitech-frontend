"use client";

import { useState } from "react";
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

export function PaymentScreen({ requestId }: { requestId: string }) {
  const t = useTranslations("ClientJourney.payment");
  const { canAccess, isSessionPending } = useClientOnlyAccess();
  const paymentQ = usePaymentQuery(requestId, canAccess);
  const { initiate, declareSimple, createPaymentKey } = usePaymentMutations(requestId);
  const [phone, setPhone] = useState("");
  const [paymentKey, setPaymentKey] = useState<string | null>(null);

  const simpleMode = clientEnv.NEXT_PUBLIC_PAYMENT_SIMPLE_MODE_ENABLED;
  const payment = paymentQ.data;

  const isWaiting =
    payment?.status === PAYMENT_STATUS.awaitingProvider ||
    payment?.status === PAYMENT_STATUS.pending;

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
            <Card className="space-y-2 p-4">
              <Tag tone="trust">
                {t(`status.${payment.status}`, { default: payment.status })}
              </Tag>
              <p className="text-lg font-bold">
                {t("amount", { value: payment.amount_xaf })}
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
              {payment.status === PAYMENT_STATUS.confirmed ||
              payment.status === PAYMENT_STATUS.held ||
              payment.status === PAYMENT_STATUS.released ? (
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
            {!simpleMode || payment.mode !== "simple" ? (
              <Card className="space-y-2 p-4">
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
                    const key = paymentKey ?? createPaymentKey();
                    if (!paymentKey) setPaymentKey(key);
                    void initiate.mutateAsync({
                      paymentId: payment.id,
                      phone: phone || undefined,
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
