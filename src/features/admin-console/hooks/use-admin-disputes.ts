"use client";

import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { adminKeys } from "@/features/admin-console/api/keys";
import { disputeListSchema, disputeSchema } from "@/features/admin-console/api/parse";
import type { DisputeResolveValues } from "@/features/admin-console/schemas/dispute-resolve.schema";

export function useDisputesQuery(status?: string) {
  return useInfiniteQuery({
    queryKey: adminKeys.disputes(status),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({ limit: "20" });
      if (status) params.set("status", status);
      if (pageParam) params.set("cursor", pageParam);
      const data = await apiFetch<unknown>(`/api/v1/admin/disputes?${params}`);
      return disputeListSchema.parse(data);
    },
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
}

export function useResolveDisputeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      disputeId,
      body,
    }: {
      disputeId: string;
      body: DisputeResolveValues;
    }) => {
      const data = await apiFetch<unknown>(
        `/api/v1/admin/disputes/${disputeId}/resolve`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      return disputeSchema.parse(data);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.disputes() });
    },
  });
}
