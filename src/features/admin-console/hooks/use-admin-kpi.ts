"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { ApiClientError } from "@/lib/api/problem";
import { adminKeys } from "@/features/admin-console/api/keys";
import { kpiSnapshotSchema } from "@/features/admin-console/api/parse";

export function useKpiLatestQuery() {
  return useQuery({
    queryKey: adminKeys.kpi(),
    queryFn: async () => {
      try {
        const data = await apiFetch<unknown>("/api/v1/admin/kpi/latest");
        return kpiSnapshotSchema.parse(data);
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
  });
}
