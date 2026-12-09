import { clientEnv } from "@/lib/env";

export type QuoteCommissionSplit = {
  commissionXaf: number;
  netXaf: number;
  ratePercent: number;
};

function splitFromBase(amountXaf: number): QuoteCommissionSplit {
  const bps = clientEnv.NEXT_PUBLIC_PAYMENT_COMMISSION_BPS;
  const commissionXaf = Math.floor((amountXaf * bps + 9999) / 10000);
  const netXaf = amountXaf - commissionXaf;
  const ratePercent = bps / 100;
  return { commissionXaf, netXaf, ratePercent };
}

/** @deprecated Préférer computeLaborCommissionSplit (RG : commission sur main-d’œuvre seulement). */
export function computeQuoteSplit(totalXaf: number): QuoteCommissionSplit {
  return splitFromBase(totalXaf);
}

/** Commission plateforme et net technicien sur la main-d’œuvre uniquement. */
export function computeLaborCommissionSplit(laborXaf: number): QuoteCommissionSplit {
  return splitFromBase(laborXaf);
}
