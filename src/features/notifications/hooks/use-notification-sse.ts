"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { clientEnv } from "@/lib/env";
import {
  getAccessToken,
  getSessionActions,
  sessionNeedsRefresh,
} from "@/features/auth/store/session";
import { useAuthReady } from "@/features/auth/hooks/use-auth-ready";
import { useToast } from "@/components/ui/toast";
import { notificationKeys } from "@/features/notifications/api/keys";
import type { NotificationItem } from "@/features/notifications/api/parse";
import { invalidateClientPaymentOnNotification } from "@/features/notifications/lib/invalidate-on-payment-sse";
import { technicianKeys } from "@/features/technician-workspace/api/keys";

const sseNotificationSchema = z.object({
  id: z.string(),
  notification_type: z.string(),
  title: z.string(),
  body: z.string(),
  data_json: z.record(z.unknown()).default({}),
  read_at: z.string().nullable(),
  created_at: z.string(),
});

function parseSseBlock(block: string): { event: string; data: string } | null {
  const lines = block.split("\n").filter((line) => line.length > 0);
  if (!lines.length) return null;
  let event = "message";
  const dataLines: string[] = [];
  for (const line of lines) {
    if (line.startsWith(":")) continue;
    if (line.startsWith("event:")) event = line.slice(6).trim();
    if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
  }
  if (!dataLines.length) return null;
  return { event, data: dataLines.join("\n") };
}

async function refreshAccessToken(): Promise<string | null> {
  const res = await fetch("/api/auth/refresh", { method: "POST", credentials: "include" });
  if (res.status === 204 || !res.ok) return null;
  const body = (await res.json()) as { access_token: string };
  return body.access_token;
}

/** Flux SSE : toasts + invalidation listes (complète FCM). */
export function useNotificationSse(): void {
  const ready = useAuthReady();
  const qc = useQueryClient();
  const toast = useToast();
  useEffect(() => {
    if (!ready) return;
    const ac = new AbortController();
    let reconnectMs = 2_000;

    const connect = async (): Promise<void> => {
      if (ac.signal.aborted) return;
      let token = getAccessToken();
      const { expiresAt } = getSessionActions();
      if (sessionNeedsRefresh(token, expiresAt) || !token) {
        token = await refreshAccessToken();
      }
      if (!token) return;

      try {
        const res = await fetch(`${clientEnv.NEXT_PUBLIC_API_BASE_URL}/api/v1/notifications/stream`, {
          method: "GET",
          headers: {
            Accept: "text/event-stream",
            Authorization: `Bearer ${token}`,
          },
          signal: ac.signal,
        });
        if (res.status === 401) {
          token = await refreshAccessToken();
          if (token && !ac.signal.aborted) {
            await connect();
          }
          return;
        }
        if (!res.ok || !res.body) {
          throw new Error(`SSE ${res.status}`);
        }

        reconnectMs = 2_000;
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (!ac.signal.aborted) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let boundary = buffer.indexOf("\n\n");
          while (boundary >= 0) {
            const chunk = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            const parsed = parseSseBlock(chunk);
            if (parsed?.event === "notification") {
              const payload = sseNotificationSchema.safeParse(JSON.parse(parsed.data));
              if (payload.success) {
                const item = payload.data as NotificationItem;
                toast.push(item.title, "info");
                void qc.invalidateQueries({ queryKey: notificationKeys.all });
                invalidateClientPaymentOnNotification(qc, item);
                const type = item.notification_type;
                if (
                  type.includes("geo.") ||
                  type.includes("demande.") ||
                  type.includes("devis.")
                ) {
                  void qc.invalidateQueries({ queryKey: technicianKeys.all });
                }
              }
            }
            boundary = buffer.indexOf("\n\n");
          }
        }
      } catch {
        if (ac.signal.aborted) return;
        await new Promise((resolve) => window.setTimeout(resolve, reconnectMs));
        reconnectMs = Math.min(reconnectMs * 2, 30_000);
        await connect();
      }
    };

    void connect();
    return () => ac.abort();
  }, [ready, qc, toast]);
}