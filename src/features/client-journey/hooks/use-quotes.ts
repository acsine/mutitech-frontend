"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { clientJourneyKeys } from "@/features/client-journey/api/keys";
import { parseMission, parseQuotes } from "@/features/client-journey/api/parse";
import type { components } from "@/lib/api/schema";

export function useQuotesQuery(requestId: string, enabled: boolean) {
  return useQuery({
    queryKey: clientJourneyKeys.quotes(requestId),
    enabled,
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/requests/${requestId}/quotes`);
      return parseQuotes(data);
    },
  });
}

export function useQuoteActions(requestId: string) {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: clientJourneyKeys.quotes(requestId) });
    void qc.invalidateQueries({ queryKey: clientJourneyKeys.request(requestId) });
    void qc.invalidateQueries({
      queryKey: clientJourneyKeys.missionForRequest(requestId),
    });
    void qc.invalidateQueries({ queryKey: clientJourneyKeys.payment(requestId) });
  };

  const accept = useMutation({
    mutationFn: async (quoteId: string) => {
      const data = await apiFetch<unknown>(
        `/api/v1/requests/quotes/${quoteId}/accept`,
        { method: "POST" },
      );
      return parseMission(data);
    },
    onSuccess: invalidate,
  });

  const refuse = useMutation({
    mutationFn: async (quoteId: string) => {
      await apiFetch<unknown>(`/api/v1/requests/quotes/${quoteId}/refuse`, {
        method: "POST",
      });
    },
    onSuccess: invalidate,
  });

  const negotiate = useMutation({
    mutationFn: async ({ quoteId, message }: { quoteId: string; message: string }) => {
      const body: components["schemas"]["QuoteActionPayload"] = { message };
      await apiFetch<unknown>(`/api/v1/requests/quotes/${quoteId}/negotiate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    },
    onSuccess: invalidate,
  });

  return { accept, refuse, negotiate };
}
