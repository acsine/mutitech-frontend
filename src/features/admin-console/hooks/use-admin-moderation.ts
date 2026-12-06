"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { adminKeys } from "@/features/admin-console/api/keys";
import {
  moderationCaseSchema,
  moderationListSchema,
} from "@/features/admin-console/api/parse";

export function useModerationPendingQuery() {
  return useQuery({
    queryKey: adminKeys.moderation(),
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/admin/moderation/pending");
      return moderationListSchema.parse(data);
    },
  });
}

export function useResolveModerationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      caseId,
      action,
      resolution_note,
    }: {
      caseId: string;
      action: string;
      resolution_note: string;
    }) => {
      const data = await apiFetch<unknown>(
        `/api/v1/admin/moderation/${caseId}/resolve`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, resolution_note }),
        },
      );
      return moderationCaseSchema.parse(data);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.moderation() });
    },
  });
}
