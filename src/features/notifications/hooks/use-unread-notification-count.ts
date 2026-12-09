"use client";

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { apiFetch } from "@/lib/api/client";
import { useAuthReady } from "@/features/auth/hooks/use-auth-ready";
import { notificationKeys } from "@/features/notifications/api/keys";

const unreadCountSchema = z.object({
  count: z.number().int().nonnegative(),
});

/** Compteur non lues pour la cloche (invalidé par SSE et mutations « lu »). */
export function useUnreadNotificationCount(enabled = true) {
  const ready = useAuthReady();
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    enabled: enabled && ready,
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/notifications/unread-count");
      return unreadCountSchema.parse(data).count;
    },
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}