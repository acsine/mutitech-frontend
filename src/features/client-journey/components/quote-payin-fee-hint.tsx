"use client";

import { useTranslations } from "next-intl";
import { usePayinFeeEstimate } from "@/features/client-journey/hooks/use-payin-fee-estimate";
import { clientDebitXaf, estimatePayinFeeXaf } from "@/lib/payin-fee";
import type { PayinNetworkCode } from "@/lib/phone/cameroon-momo-network";

type QuotePayinFeeHintProps = {
  laborXaf: number;
  worstCaseCm?: boolean;
  network?: PayinNetworkCode;
  translationKey?: "payinFeeClient" | "clientPayinFeeHint";
};

/** Frais MoMo depuis GET /api/v1/payments/payin-fee-estimate (tarifs SasPay). */
export function QuotePayinFeeHint({
  laborXaf,
  worstCaseCm = true,
  network,
  translationKey = "payinFeeClient",
}: QuotePayinFeeHintProps) {
  const ns = translationKey === "clientPayinFeeHint" ? "Technician.quote" : "ClientJourney.quotes";
  const t = useTranslations(ns);
  const estimate = usePayinFeeEstimate(laborXaf, {
    worstCaseCm,
    network,
    enabled: laborXaf > 0,
  });
  const fee = estimate.data?.fee_xaf ?? estimatePayinFeeXaf(laborXaf);
  const debit = estimate.data?.client_debit_xaf ?? clientDebitXaf(laborXaf, fee);
  if (laborXaf <= 0) return null;
  return (
    <p className="text-xs text-muted">
      {t(translationKey, {
        fee: fee.toLocaleString("fr-FR"),
        debit: debit.toLocaleString("fr-FR"),
      })}
    </p>
  );
}