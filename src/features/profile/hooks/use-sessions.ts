"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { SessionItem } from "@/features/profile/api/parse";
import { parseSessions } from "@/features/profile/api/parse";
import { profileKeys } from "@/features/profile/api/keys";
import { getOrCreateDeviceId } from "@/lib/api/device";

export function useSessionsQuery() {
  return useQuery({
    queryKey: profileKeys.sessions(),
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/users/me/sessions", {
        method: "GET",
      });
      return parseSessions(data);
    },
  });
}

export function useRevokeSessionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      await apiFetch<void>(`/api/v1/users/me/sessions/${sessionId}`, {
        method: "DELETE",
      });
      return sessionId;
    },
    onMutate: async (sessionId) => {
      await qc.cancelQueries({ queryKey: profileKeys.sessions() });
      const previous = qc.getQueryData<SessionItem[]>(profileKeys.sessions());
      if (previous) {
        qc.setQueryData<SessionItem[]>(
          profileKeys.sessions(),
          previous.filter((s) => s.id !== sessionId),
        );
      }
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) {
        qc.setQueryData(profileKeys.sessions(), context.previous);
      }
    },
  });
}

export function isCurrentDevice(session: SessionItem): boolean {
  const deviceId = getOrCreateDeviceId();
  return session.device_id === deviceId;
}
