import { PAYMENT_STATUS } from "@/features/client-journey/lib/status";

type LaborPaymentLike = {
  status?: string;
  paid_xaf?: number;
} | null | undefined;

/** Paiement main-d’œuvre validé (aligné backend : acompte confirmé ou statut séquestre). */
export function isLaborPaymentSettled(
  paymentOrStatus: LaborPaymentLike | string | undefined,
): boolean {
  if (!paymentOrStatus) return false;
  if (typeof paymentOrStatus === "string") {
    return (
      paymentOrStatus === PAYMENT_STATUS.confirmed ||
      paymentOrStatus === PAYMENT_STATUS.held ||
      paymentOrStatus === PAYMENT_STATUS.released
    );
  }
  if ((paymentOrStatus.paid_xaf ?? 0) > 0) return true;
  const status = paymentOrStatus.status;
  return (
    status === PAYMENT_STATUS.confirmed ||
    status === PAYMENT_STATUS.held ||
    status === PAYMENT_STATUS.released
  );
}

/** Valide un acompte : plancher commission + 1, plafond reste dû. */
export function validateChargeAmount(
  amount: number,
  minCharge: number,
  remaining: number,
): boolean {
  if (!Number.isInteger(amount) || amount < 1) return false;
  if (amount > remaining) return false;
  if (amount === remaining) return remaining >= 1;
  return amount >= minCharge;
}
