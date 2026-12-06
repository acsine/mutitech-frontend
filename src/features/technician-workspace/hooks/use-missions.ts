"use client";

import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { technicianKeys } from "@/features/technician-workspace/api/keys";
import { parseMissionList } from "@/features/technician-workspace/api/parse";
import type { components } from "@/lib/api/schema";

type MissionTransition = components["schemas"]["MissionTransitionPayload"];

export function useMissionsInfiniteQuery(status?: string) {
  return useInfiniteQuery({
    queryKey: technicianKeys.missions(status),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (pageParam) params.set("cursor", pageParam);
      params.set("limit", "20");
      const data = await apiFetch<unknown>(`/api/v1/missions?${params}`);
      return parseMissionList(data);
    },
    getNextPageParam: (last) =>
      last.has_more && last.next_cursor ? last.next_cursor : undefined,
  });
}

export function useMissionTransitionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      missionId,
      payload,
    }: {
      missionId: string;
      payload: MissionTransition;
    }) => {
      return apiFetch<unknown>(`/api/v1/missions/${missionId}/transition`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: technicianKeys.missions() });
    },
  });
}
