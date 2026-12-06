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
  candidatureListPageSchema,
  candidatureSchema,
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

/** Recherche paginée jusqu'à trouver le dossier (pas d'endpoint détail dédié). */
export function useCandidatureDetailQuery(userId: string) {
  return useQuery({
    queryKey: adminKeys.candidatureDetail(userId),
    queryFn: async () => {
      let cursor: string | undefined;
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const params = new URLSearchParams({ limit: "100" });
        if (cursor) params.set("cursor", cursor);
        const data = await apiFetch<unknown>(`/api/v1/admin/candidatures?${params}`);
        const page = candidatureListPageSchema.parse(data);
        const hit = page.items.find((item) => item.user_id === userId);
        if (hit) return candidatureSchema.parse(hit);
        if (!page.has_more || !page.next_cursor) break;
        cursor = page.next_cursor;
      }
      return null;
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
