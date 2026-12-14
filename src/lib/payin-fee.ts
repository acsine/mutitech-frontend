import { clientEnv } from "@/lib/env";

/** Frais Mobile Money estimés (payés par le client, ADD_ON SasPay). */
export function estimatePayinFeeXaf(serviceXaf: number): number {
  if (serviceXaf <= 0) return 0;
  const bps = clientEnv.NEXT_PUBLIC_PAYIN_FEE_BPS;
  const fixed = clientEnv.NEXT_PUBLIC_PAYIN_FEE_FIXED_XAF;
  const percentPart = Math.floor((serviceXaf * bps + 9999) / 10000);
  return percentPart + fixed;
}

export function clientDebitXaf(serviceXaf: number, providerFeeXaf?: number): number {
  const fee = providerFeeXaf ?? estimatePayinFeeXaf(serviceXaf);
  return Math.max(0, serviceXaf) + Math.max(0, fee);
}