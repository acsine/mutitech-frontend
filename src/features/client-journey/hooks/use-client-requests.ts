"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { clientJourneyKeys } from "@/features/client-journey/api/keys";
import {
  parseMissionList,
  parseRequestDetail,
  parseRequestList,
} from "@/features/client-journey/api/parse";

export function useClientRequestsInfinite(enabled = true) {
  return useInfiniteQuery({
    queryKey: clientJourneyKeys.requests(),
    enabled,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set("cursor", pageParam);
      const data = await apiFetch<unknown>(`/api/v1/requests?${params}`);
      return parseRequestList(data);
    },
    getNextPageParam: (last) =>
      last.has_more ? (last.next_cursor ?? undefined) : undefined,
  });
}

export function useRequestDetailQuery(requestId: string, enabled: boolean) {
  return useQuery({
    queryKey: clientJourneyKeys.request(requestId),
    enabled,
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/requests/${requestId}`);
      return parseRequestDetail(data);
    },
  });
}

export function useMissionForRequest(requestId: string, enabled: boolean) {
  return useQuery({
    queryKey: clientJourneyKeys.missionForRequest(requestId),
    enabled,
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/missions?limit=50");
      const parsed = parseMissionList(data);
      return parsed.items.find((m) => m.request_id === requestId) ?? null;
    },
  });
}
