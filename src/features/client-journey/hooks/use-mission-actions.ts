"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { clientJourneyKeys } from "@/features/client-journey/api/keys";
import type { components } from "@/lib/api/schema";

export function useMissionClientActions(requestId: string) {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({
      queryKey: clientJourneyKeys.missionForRequest(requestId),
    });
    void qc.invalidateQueries({ queryKey: clientJourneyKeys.request(requestId) });
  };

  const confirmMission = useMutation({
    mutationFn: async (missionId: string) => {
      await apiFetch<unknown>(`/api/v1/missions/${missionId}/confirm`, {
        method: "POST",
      });
    },
    onSuccess: invalidate,
  });

  const openDispute = useMutation({
    mutationFn: async (payload: components["schemas"]["DisputeOpenRequest"]) => {
      await apiFetch<unknown>("/api/v1/disputes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    },
  });

  return { confirmMission, openDispute };
}
