"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { parseQuote } from "@/features/technician-workspace/api/parse";
import { technicianKeys } from "@/features/technician-workspace/api/keys";
import type { QuoteFormValues } from "@/features/technician-workspace/schemas/quote.schema";

export function useSendQuoteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      requestId,
      values,
    }: {
      requestId: string;
      values: QuoteFormValues;
    }) => {
      const data = await apiFetch<unknown>(`/api/v1/requests/${requestId}/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          labor_xaf: values.laborXaf,
          parts_xaf: values.partsXaf,
          delay_hours: values.delayHours,
          validity_hours: values.validityHours,
        }),
      });
      return parseQuote(data);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: technicianKeys.all });
    },
  });
}
