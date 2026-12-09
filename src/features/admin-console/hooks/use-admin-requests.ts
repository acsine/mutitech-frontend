"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import {
  adminKeys,
  type ServiceRequestListFilters,
} from "@/features/admin-console/api/keys";
import {
  adminRequestDetailSchema,
  adminRequestListPageSchema,
  adminRequestQuotesSchema,
} from "@/features/admin-console/api/parse";

export function useAdminRequestsQuery(
  filters: ServiceRequestListFilters,
  enabled = true,
) {
  return useInfiniteQuery({
    queryKey: adminKeys.requests(filters),
    enabled,
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({ limit: "20" });
      if (filters.status) params.set("status", filters.status);
      if (pageParam) params.set("cursor", pageParam);
      const data = await apiFetch<unknown>(`/api/v1/admin/requests?${params}`);
      return adminRequestListPageSchema.parse(data);
    },
    getNextPageParam: (last) =>
      last.has_more && last.next_cursor ? last.next_cursor : undefined,
  });
}

export function useAdminRequestQuotesQuery(requestId: string, enabled = true) {
  return useQuery({
    queryKey: [...adminKeys.all, "request", requestId, "quotes"],
    enabled,
    queryFn: async () => {
      const data = await apiFetch<unknown>(
        `/api/v1/admin/requests/${requestId}/quotes`,
      );
      return adminRequestQuotesSchema.parse(data).items;
    },
  });
}

export function useAdminAssignTechnicianMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { requestId: string; technicianUserId: string }) => {
      const data = await apiFetch<unknown>(
        `/api/v1/admin/requests/${input.requestId}/assign`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ technician_user_id: input.technicianUserId }),
        },
      );
      return adminRequestDetailSchema.parse(data);
    },
    onSuccess: async (_data, variables) => {
      await qc.invalidateQueries({ queryKey: [...adminKeys.all, "requests"] });
      await qc.invalidateQueries({
        queryKey: adminKeys.requestDetail(variables.requestId),
      });
      await qc.invalidateQueries({
        queryKey: [...adminKeys.all, "request", variables.requestId, "quotes"],
      });
    },
  });
}

export function useAdminRequestDetailQuery(requestId: string) {
  return useQuery({
    queryKey: adminKeys.requestDetail(requestId),
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/admin/requests/${requestId}`);
      return adminRequestDetailSchema.parse(data);
    },
  });
}

export function useAdminCancelRequestMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (requestId: string) => {
      await apiFetch<unknown>(`/api/v1/admin/requests/${requestId}/cancel`, {
        method: "POST",
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: [...adminKeys.all, "requests"] });
      await qc.invalidateQueries({ queryKey: [...adminKeys.all, "request"] });
    },
  });
}

export function useAdminFlagRequestMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { requestId: string; reason: string }) => {
      return apiFetch<{ case_id: string }>(
        `/api/v1/admin/requests/${input.requestId}/moderation`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: input.reason }),
        },
      );
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: adminKeys.moderation() });
    },
  });
}