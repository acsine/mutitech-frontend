"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { adminKeys } from "@/features/admin-console/api/keys";
import { auditListSchema } from "@/features/admin-console/api/parse";

export function useAuditLogQuery() {
  return useInfiniteQuery({
    queryKey: adminKeys.audit(),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({ limit: "30" });
      if (pageParam) params.set("cursor", pageParam);
      const data = await apiFetch<unknown>(`/api/v1/admin/audit?${params}`);
      return auditListSchema.parse(data);
    },
    getNextPageParam: (last) =>
      last.has_more && last.next_cursor ? last.next_cursor : undefined,
  });
}
