"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CameroonPhoneInput } from "@/components/ui/cameroon-phone-input";
import { Tag } from "@/components/ui/tag";
import { ClientShell } from "@/features/client-journey/components/client-shell";
import { ClientQueryState } from "@/features/client-journey/components/client-query-state";
import {
  usePaymentMutations,
  usePaymentQuery,
} from "@/features/client-journey/hooks/use-payment";
import { useRequestDetailQuery } from "@/features/client-journey/hooks/use-client-requests";
import { useClientOnlyAccess } from "@/features/client-journey/hooks/use-client-only-access";
import { clientEnv } from "@/lib/env";
import { PAYMENT_STATUS } from "@/features/client-journey/lib/status";
import { validateChargeAmount } from "@/features/client-journey/lib/labor-payment";
import { usePayinFeeEstimate } from "@/features/client-journey/hooks/use-payin-fee-estimate";
import { clientDebitXaf, estimatePayinFeeXaf } from "@/lib/payin-fee";
import {
  inferCameroonPayinNetwork,
  PAYIN_NETWORK_MTN_CM,
  PAYIN_NETWORK_ORANGE_CM,
  type PayinNetworkCode,
} from "@/lib/phone/cameroon-momo-network";
import {
  getCameroonPhoneIssue,
  normalizeCameroonPhoneForApi,
} from "@/lib/phone/cameroon-phone";
import {
  PaymentAwaitingModal,
  type PaymentAwaitingModalPhase,
} from "@/features/client-journey/components/payment-awaiting-modal";
import { assignWithNavigationLoading } from "@/lib/navigation/navigation-loading-store";

export function PaymentScreen({ requestId }: { requestId: string }) {
  const t = useTranslations("ClientJourney.payment");
  const { canAccess, isSessionPending } = useClientOnlyAccess();
  const paymentQ = usePaymentQuery(requestId, canAccess);
  const detailQ = useRequestDetailQuery(requestId, canAccess);
  const { initiate, declareSimple, switchToSecured, createPaymentKey } =
    usePaymentMutations(requestId);
  const [phone, setPhone] = useState("");
  const [payinNetwork, setPayinNetwork] =
    useState<PayinNetworkCode>(PAYIN_NETWORK_MTN_CM);
  const networkTouchedRef = useRef(false);
  const [chargeAmount, setChargeAmount] = useState("");
  const [amountError, setAmountError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [paymentKey, setPaymentKey] = useState<string | null>(null);
  const [awaitingModalPhase, setAwaitingModalPhase] =
    useState<PaymentAwaitingModalPhase | null>(null);

  const simpleMode = clientEnv.NEXT_PUBLIC_PAYMENT_SIMPLE_MODE_ENABLED;
  const testModeUi = clientEnv.NEXT_PUBLIC_PAYMENT_TEST_MODE;
  const payment = paymentQ.data;

  const remaining = payment?.remaining_xaf ?? payment?.amount_xaf ?? 0;
  const minCharge = payment?.min_charge_xaf ?? 1;
  const due = payment?.due_xaf || payment?.amount_xaf || 0;
  const paid = payment?.paid_xaf ?? 0;
  const chargeParsed = Number.parseInt(chargeAmount.replace(/\s/g, ""), 10);
  const chargeService =
    Number.isFinite(chargeParsed) && chargeParsed > 0 ? chargeParsed : remaining;
  const feeEstimateQ = usePayinFeeEstimate(chargeService, {
    network: payinNetwork,
    enabled: Boolean(payment?.mode === "secured" && chargeService > 0 && canAccess),
  });
  const feeOnCharge =
    payment?.mode === "secured"
      ? (feeEstimateQ.data?.fee_xaf ?? estimatePayinFeeXaf(chargeService))
      : 0;
  const clientDebitCharge =
    payment?.mode === "secured"
      ? (feeEstimateQ.data?.client_debit_xaf ??
        clientDebitXaf(chargeService, feeOnCharge))
      : chargeService;
  const remainingFeeEstimate = usePayinFeeEstimate(remaining, {
    worstCaseCm: true,
    enabled: Boolean(payment?.mode === "secured" && remaining > 0 && canAccess),
  });
  const displayRemainingFee =
    remainingFeeEstimate.data?.fee_xaf ?? payment?.estimated_provider_fee_xaf ?? 0;
  const displayClientPayable =
    remainingFeeEstimate.data?.client_debit_xaf ??
    payment?.client_payable_xaf ??
    remaining + displayRemainingFee;

  useEffect(() => {
    if (remaining > 0) {
      setChargeAmount(String(remaining));
      setPaymentKey(null);
    }
  }, [payment?.id, remaining]);

  useEffect(() => {
    const fromRequest = detailQ.data?.phone?.trim();
    if (fromRequest && !phone.trim()) {
      setPhone(fromRequest);
    }
  }, [detailQ.data?.phone, phone]);

  useEffect(() => {
    if (networkTouchedRef.current) return;
    const inferred = inferCameroonPayinNetwork(phone);
    if (inferred) setPayinNetwork(inferred);
  }, [phone]);

  const isWaitingProvider = payment?.status === PAYMENT_STATUS.awaitingProvider;
  const isSimpleAwaitingCounterparty =
    payment?.mode === "simple" && payment?.status === PAYMENT_STATUS.pending;
  const canPayMore =
    remaining > 0 && payment?.status !== PAYMENT_STATUS.released && !isWaitingProvider;
  const canSwitchToMomo =
    payment != null &&
    payment.mode === "simple" &&
    remaining > 0 &&
    payment.status !== PAYMENT_STATUS.released &&
    (payment.status === PAYMENT_STATUS.draft ||
      payment.status === PAYMENT_STATUS.pending ||
      payment.status === PAYMENT_STATUS.failed);
  const showMomoForm = payment?.mode === "secured" && canPayMore;

  const awaitingProviderCharge = useMemo(() => {
    const charges = payment?.charges ?? [];
    return charges
      .filter((c) => c.status === PAYMENT_STATUS.awaitingProvider)
      .sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )[0];
  }, [payment?.charges]);

  const PAYMENT_POLL_MS = 8_000;

  useEffect(() => {
    const status = payment?.status;
    if (!status) return;
    if (status === PAYMENT_STATUS.awaitingProvider) {
      setAwaitingModalPhase("waiting");
      return;
    }
    if (awaitingModalPhase === "waiting") {
      if (
        status === PAYMENT_STATUS.confirmed ||
        status === PAYMENT_STATUS.held ||
        status === PAYMENT_STATUS.released
      ) {
        setAwaitingModalPhase("success");
        const id = window.setTimeout(() => setAwaitingModalPhase(null), 2_500);
        return () => window.clearTimeout(id);
      }
      if (status === PAYMENT_STATUS.failed) {
        setAwaitingModalPhase("failed");
      }
    }
    return undefined;
  }, [payment?.status, awaitingModalPhase]);

  useEffect(() => {
    if (payment?.status !== PAYMENT_STATUS.awaitingProvider) return;
    const id = window.setInterval(() => {
      void paymentQ.refetch();
    }, PAYMENT_POLL_MS);
    return () => window.clearInterval(id);
  }, [payment?.status, paymentQ]);

  const providerSyncedAtLabel = useMemo(() => {
    const at = awaitingProviderCharge?.provider_last_synced_at;
    if (!at) return null;
    try {
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(at));
    } catch {
      return at;
    }
  }, [awaitingProviderCharge?.provider_last_synced_at]);

  const awaitingModalOpen = awaitingModalPhase !== null;

  return (
    <ClientShell>
      <PaymentAwaitingModal
        open={awaitingModalOpen}
        phase={awaitingModalPhase ?? "waiting"}
        providerStatus={awaitingProviderCharge?.provider_status}
        providerSyncedAt={providerSyncedAtLabel}
        onClose={() => setAwaitingModalPhase(null)}
      />
      <Header title={t("title")} subtitle={t("subtitle")} />
      <ClientQueryState
        isLoading={isSessionPending || paymentQ.isLoading}
        isError={canAccess && paymentQ.isError && paymentQ.data !== null}
        isEmpty={!paymentQ.isLoading && !paymentQ.data}
        emptyTitle={t("noPaymentYet")}
        errorMessage={
          paymentQ.error instanceof Error ? paymentQ.error.message : undefined
        }
        onRetry={() => paymentQ.refetch()}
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
              {payment.mode === "secured" && remaining > 0 ? (
                <>
                  <p className="text-sm text-muted">
                    {t("providerFeeEstimate", {
                      fee: displayRemainingFee.toLocaleString("fr-FR"),
                    })}
                  </p>
                  <p className="text-sm font-semibold text-ink-primary">
                    {t("clientPayableTotal", {
                      total: displayClientPayable.toLocaleString("fr-FR"),
                    })}
                  </p>
                </>
              ) : null}
              <p className="text-sm text-muted">{t("mode", { mode: payment.mode })}</p>
              {payment.provider_reference ? (
                <p className="text-xs text-muted">
                  {t("reference", { ref: payment.provider_reference })}
                </p>
              ) : null}
              {isWaitingProvider ? (
                <div className="space-y-1" role="status" aria-live="polite">
                  <p className="text-sm text-muted">{t("waiting")}</p>
                  {awaitingProviderCharge?.provider_status ? (
                    <p className="text-sm text-ink-primary">
                      {t("providerOperatorStatus", {
                        status: awaitingProviderCharge.provider_status,
                      })}
                    </p>
                  ) : null}
                  {providerSyncedAtLabel ? (
                    <p className="text-xs text-muted">
                      {t("providerVerifiedAt", { at: providerSyncedAtLabel })}
                    </p>
                  ) : null}
                </div>
              ) : null}
              {isSimpleAwaitingCounterparty ? (
                <div className="space-y-3" role="status" aria-live="polite">
                  <p className="text-sm text-muted">{t("simpleAwaitingTechnician")}</p>
                  {canSwitchToMomo ? (
                    <p className="text-sm text-ink-primary">
                      {t("simpleMomoInsteadHint")}
                    </p>
                  ) : null}
                </div>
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
            {canSwitchToMomo ? (
              <Button
                type="button"
                fullWidth
                variant="secondary"
                loading={switchToSecured.isPending}
                onClick={() => switchToSecured.mutateAsync(payment.id)}
              >
                {t("switchToMomoCta")}
              </Button>
            ) : null}
            {simpleMode &&
            payment.mode === "simple" &&
            payment.status === PAYMENT_STATUS.draft ? (
              <details className="rounded-card border border-border/60 bg-surface p-4">
                <summary className="cursor-pointer text-sm font-semibold text-ink-primary">
                  {t("simpleDeclareSection")}
                </summary>
                <p className="mt-2 text-xs text-muted">{t("simpleDeclareHint")}</p>
                <Button
                  type="button"
                  fullWidth
                  className="mt-3"
                  variant="ghost"
                  loading={declareSimple.isPending}
                  onClick={() => declareSimple.mutateAsync(payment.id)}
                >
                  {t("declareSimple")}
                </Button>
              </details>
            ) : null}
            {showMomoForm ? (
              <Card className="space-y-2 p-4">
                <Input
                  label={t("chargeAmountLabel")}
                  id="charge-amount"
                  inputMode="numeric"
                  value={chargeAmount}
                  hint={t("chargeAmountHint", { min: minCharge })}
                  aria-describedby="charge-momo-debit"
                  error={amountError ?? undefined}
                  onChange={(e) => {
                    setChargeAmount(e.target.value);
                    setAmountError(null);
                  }}
                />
                <p id="charge-momo-debit" className="text-xs text-muted">
                  {t("chargeMomoDebit", {
                    fee: feeOnCharge.toLocaleString("fr-FR"),
                    total: clientDebitCharge.toLocaleString("fr-FR"),
                  })}
                </p>
                <Select
                  label={t("networkLabel")}
                  id="momo-network"
                  value={payinNetwork}
                  options={[
                    { value: PAYIN_NETWORK_MTN_CM, label: t("networkMtn") },
                    { value: PAYIN_NETWORK_ORANGE_CM, label: t("networkOrange") },
                  ]}
                  onValueChange={(v) => {
                    networkTouchedRef.current = true;
                    setPayinNetwork(v as PayinNetworkCode);
                  }}
                />
                <CameroonPhoneInput
                  label={t("phoneLabel")}
                  id="momo-phone"
                  value={phone}
                  error={phoneError ?? undefined}
                  onChange={(v) => {
                    setPhone(v);
                    setPhoneError(null);
                  }}
                  autoComplete="tel"
                />
                <p className="text-xs text-muted">{t("networkHint")}</p>
                <Button
                  type="button"
                  fullWidth
                  loading={initiate.isPending}
                  onClick={async () => {
                    const parsed = Number.parseInt(chargeAmount.replace(/\s/g, ""), 10);
                    if (!validateChargeAmount(parsed, minCharge, remaining)) {
                      setAmountError(
                        t("chargeAmountError", { min: minCharge, max: remaining }),
                      );
                      return;
                    }
                    const phoneIssue = getCameroonPhoneIssue(phone);
                    if (phoneIssue) {
                      setPhoneError(t(`phoneIssue.${phoneIssue}`));
                      return;
                    }
                    const inferred = inferCameroonPayinNetwork(phone);
                    if (inferred && inferred !== payinNetwork) {
                      setPhoneError(t("networkPhoneMismatch"));
                      return;
                    }
                    const key = paymentKey ?? createPaymentKey();
                    if (!paymentKey) setPaymentKey(key);
                    try {
                      const updated = await initiate.mutateAsync({
                        paymentId: payment.id,
                        phone: normalizeCameroonPhoneForApi(phone),
                        network: payinNetwork,
                        amountXaf: parsed,
                        idempotencyKey: key,
                      });
                      if (updated.status === PAYMENT_STATUS.awaitingProvider) {
                        setAwaitingModalPhase("waiting");
                      }
                      if (updated.checkout_url) {
                        assignWithNavigationLoading(updated.checkout_url);
                        return;
                      }
                    } catch (error) {
                      setAmountError(
                        error instanceof Error ? error.message : t("failed"),
                      );
                    }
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
