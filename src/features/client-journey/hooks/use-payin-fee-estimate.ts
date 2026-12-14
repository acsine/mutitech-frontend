"use client";

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { apiFetch } from "@/lib/api/client";
import type { PayinNetworkCode } from "@/lib/phone/cameroon-momo-network";
import { clientDebitXaf, estimatePayinFeeXaf } from "@/lib/payin-fee";

const payinFeeEstimateSchema = z.object({
  service_xaf: z.number().int().positive(),
  network: z.string(),
  fee_xaf: z.number().int().nonnegative(),
  client_debit_xaf: z.number().int().nonnegative(),
  fee_source: z.enum(["saspay", "fallback"]),
});

export type PayinFeeEstimate = z.infer<typeof payinFeeEstimateSchema>;

export function usePayinFeeEstimate(
  amountXaf: number,
  options: {
    network?: PayinNetworkCode;
    worstCaseCm?: boolean;
    enabled?: boolean;
  } = {},
) {
  const enabled = (options.enabled ?? true) && amountXaf > 0;
  return useQuery({
    queryKey: [
      "payin-fee-estimate",
      amountXaf,
      options.network ?? null,
      options.worstCaseCm ?? false,
    ],
    enabled,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const params = new URLSearchParams({ amount_xaf: String(amountXaf) });
      if (options.worstCaseCm) {
        params.set("worst_case_cm", "true");
      } else if (options.network) {
        params.set("network", options.network);
      }
      const data = await apiFetch<unknown>(
        `/api/v1/payments/payin-fee-estimate?${params.toString()}`,
      );
      return payinFeeEstimateSchema.parse(data);
    },
    placeholderData: () => {
      const fee = estimatePayinFeeXaf(amountXaf);
      return {
        service_xaf: amountXaf,
        network: options.network ?? "max_cm",
        fee_xaf: fee,
        client_debit_xaf: clientDebitXaf(amountXaf, fee),
        fee_source: "fallback" as const,
      };
    },
  });
}