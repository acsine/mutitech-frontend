"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { technicianKeys } from "@/features/technician-workspace/api/keys";
import { parsePublicTechnician } from "@/features/technician-workspace/api/parse";
import { useSessionStore } from "@/features/auth/store/session";

export function useOwnPublicProfileQuery() {
  const userId = useSessionStore((s) => s.user?.id);
  return useQuery({
    queryKey: technicianKeys.publicCard(userId ?? ""),
    enabled: Boolean(userId),
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/technicians/${userId}/public`);
      return parsePublicTechnician(data);
    },
  });
}
