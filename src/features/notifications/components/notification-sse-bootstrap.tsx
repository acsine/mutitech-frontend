"use client";

import { useNotificationSse } from "@/features/notifications/hooks/use-notification-sse";

/** Maintient la connexion SSE notifications pour l'utilisateur connecté. */
export function NotificationSseBootstrap() {
  useNotificationSse();
  return null;
}