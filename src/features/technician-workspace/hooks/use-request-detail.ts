"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { technicianKeys } from "@/features/technician-workspace/api/keys";
import { parseRequestDetail } from "@/features/technician-workspace/api/parse";

export function useRequestDetailQuery(requestId: string, enabled: boolean) {
  return useQuery({
    queryKey: technicianKeys.request(requestId),
    enabled: enabled && Boolean(requestId),
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/requests/${requestId}`);
      return parseRequestDetail(data);
    },
  });
}
