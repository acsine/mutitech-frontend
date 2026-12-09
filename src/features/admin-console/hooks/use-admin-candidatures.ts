"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import {
  adminKeys,
  type CandidatureListFilters,
} from "@/features/admin-console/api/keys";
import {
  candidatureDetailSchema,
  candidatureListPageSchema,
} from "@/features/admin-console/api/parse";
import type { CandidatureDecisionValues } from "@/features/admin-console/schemas/candidature-decision.schema";

export function useCandidaturesQuery(filters: CandidatureListFilters) {
  return useInfiniteQuery({
    queryKey: adminKeys.candidatures(filters),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({ limit: "20" });
      if (filters.status) params.set("status", filters.status);
      if (filters.city_id) params.set("city_id", filters.city_id);
      if (filters.specialty_id) params.set("specialty_id", filters.specialty_id);
      if (pageParam) params.set("cursor", pageParam);
      const data = await apiFetch<unknown>(`/api/v1/admin/candidatures?${params}`);
      return candidatureListPageSchema.parse(data);
    },
    getNextPageParam: (last) =>
      last.has_more && last.next_cursor ? last.next_cursor : undefined,
  });
}

export function useCandidatureDetailQuery(userId: string) {
  return useQuery({
    queryKey: adminKeys.candidatureDetail(userId),
    queryFn: async () => {
      const data = await apiFetch<unknown>(
        `/api/v1/admin/candidatures/${encodeURIComponent(userId)}`,
      );
      return candidatureDetailSchema.parse(data);
    },
    retry: (failureCount, error) => {
      if (error instanceof Error && error.message.toLowerCase().includes("introuvable")) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

export function useCandidatureDecisionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      body,
    }: {
      userId: string;
      body: CandidatureDecisionValues;
    }) => {
      await apiFetch<void>(`/api/v1/admin/candidatures/${userId}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
      void qc.invalidateQueries({ queryKey: adminKeys.candidatureDetail(vars.userId) });
    },
  });
}
