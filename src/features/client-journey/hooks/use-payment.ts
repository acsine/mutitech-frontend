"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { clientJourneyKeys } from "@/features/client-journey/api/keys";
import { parsePayment } from "@/features/client-journey/api/parse";
import { createIdempotencyKey } from "@/features/client-journey/lib/idempotency";
import type { components } from "@/lib/api/schema";
import type { PayinNetworkCode } from "@/lib/phone/cameroon-momo-network";

export function usePaymentQuery(requestId: string, enabled: boolean) {
  return useQuery({
    queryKey: clientJourneyKeys.payment(requestId),
    enabled,
    // Mise à jour via SSE (paiement.confirme / paiement.echoue) — pas de polling HTTP.
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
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
      network,
      amountXaf,
      idempotencyKey,
    }: {
      paymentId: string;
      phone?: string;
      network?: PayinNetworkCode;
      amountXaf?: number;
      idempotencyKey: string;
    }) => {
      const body: components["schemas"]["PaymentCreateRequest"] & {
        network?: PayinNetworkCode | null;
      } = {
        payment_id: paymentId,
        phone: phone ?? null,
        network: network ?? null,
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

  const switchToSecured = useMutation({
    mutationFn: async (paymentId: string) => {
      const body = { payment_id: paymentId };
      const data = await apiFetch<unknown>("/api/v1/payments/switch-to-secured", {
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
    switchToSecured,
    createPaymentKey: () => createIdempotencyKey("payment"),
  };
}
