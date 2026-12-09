"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { clientJourneyKeys } from "@/features/client-journey/api/keys";
import { parsePayment } from "@/features/client-journey/api/parse";
import { createIdempotencyKey } from "@/features/client-journey/lib/idempotency";
import { PAYMENT_STATUS } from "@/features/client-journey/lib/status";
import type { components } from "@/lib/api/schema";

const POLL_STATUSES = new Set<string>([
  PAYMENT_STATUS.awaitingProvider,
  PAYMENT_STATUS.pending,
  PAYMENT_STATUS.draft,
]);

export function usePaymentQuery(requestId: string, enabled: boolean) {
  return useQuery({
    queryKey: clientJourneyKeys.payment(requestId),
    enabled,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && POLL_STATUSES.has(status) ? 4000 : false;
    },
    queryFn: async () => {
      try {
        const data = await apiFetch<unknown>(`/api/v1/requests/${requestId}/payment`);
        return parsePayment(data);
      } catch (error) {
        if (error instanceof Error && /404|introuvable/i.test(error.message)) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
  });
}

export function usePaymentMutations(requestId: string) {
  const qc = useQueryClient();
  const refresh = () =>
    void qc.invalidateQueries({ queryKey: clientJourneyKeys.payment(requestId) });

  const initiate = useMutation({
    mutationFn: async ({
      paymentId,
      phone,
      amountXaf,
      idempotencyKey,
    }: {
      paymentId: string;
      phone?: string;
      amountXaf?: number;
      idempotencyKey: string;
    }) => {
      const body: components["schemas"]["PaymentCreateRequest"] = {
        payment_id: paymentId,
        phone: phone ?? null,
        amount_xaf: amountXaf ?? null,
      };
      const data = await apiFetch<unknown>("/api/v1/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        idempotencyKey,
      });
      return parsePayment(data);
    },
    onSuccess: refresh,
  });

  const declareSimple = useMutation({
    mutationFn: async (paymentId: string) => {
      const body: components["schemas"]["SimpleDeclareRequest"] = {
        payment_id: paymentId,
      };
      const data = await apiFetch<unknown>("/api/v1/payments/simple/declare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return parsePayment(data);
    },
    onSuccess: refresh,
  });

  return {
    initiate,
    declareSimple,
    createPaymentKey: () => createIdempotencyKey("payment"),
  };
}
