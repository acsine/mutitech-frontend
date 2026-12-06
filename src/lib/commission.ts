import { clientEnv } from "@/lib/env";

/** Calcule commission et net en XAF (même arrondi que le backend : commission au supérieur). */
export function computeQuoteSplit(totalXaf: number): {
  commissionXaf: number;
  netXaf: number;
  ratePercent: number;
} {
  const bps = clientEnv.NEXT_PUBLIC_PAYMENT_COMMISSION_BPS;
  const commissionXaf = Math.floor((totalXaf * bps + 9999) / 10000);
  const netXaf = totalXaf - commissionXaf;
  const ratePercent = bps / 100;
  return { commissionXaf, netXaf, ratePercent };
}
