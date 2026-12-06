"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { NotificationPreferences } from "@/features/profile/api/parse";
import { parseNotificationPrefs } from "@/features/profile/api/parse";
import { profileKeys } from "@/features/profile/api/keys";

type PatchPrefs = {
  push_enabled?: boolean;
  email_enabled?: boolean;
  marketing_enabled?: boolean;
};

export function useNotificationPreferencesQuery() {
  return useQuery({
    queryKey: profileKeys.notificationPrefs(),
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/notifications/preferences", {
        method: "GET",
      });
      return parseNotificationPrefs(data);
    },
  });
}

export function usePatchNotificationPreferencesMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: PatchPrefs) => {
      const data = await apiFetch<unknown>("/api/v1/notifications/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      return parseNotificationPrefs(data);
    },
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: profileKeys.notificationPrefs() });
      const previous = qc.getQueryData<NotificationPreferences>(
        profileKeys.notificationPrefs(),
      );
      if (previous) {
        qc.setQueryData<NotificationPreferences>(profileKeys.notificationPrefs(), {
          ...previous,
          push_enabled: patch.push_enabled ?? previous.push_enabled,
          email_enabled: patch.email_enabled ?? previous.email_enabled,
          marketing_enabled: patch.marketing_enabled ?? previous.marketing_enabled,
        });
      }
      return { previous };
    },
    onError: (_err, _patch, context) => {
      if (context?.previous) {
        qc.setQueryData(profileKeys.notificationPrefs(), context.previous);
      }
    },
    onSuccess: (data) => {
      qc.setQueryData(profileKeys.notificationPrefs(), data);
    },
  });
}
