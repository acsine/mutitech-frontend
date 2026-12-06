"use client";

import { useEffect } from "react";
import { useRouter } from "@/navigation";
import { clientEnv } from "@/lib/env";
import { notificationHref } from "@/features/notifications/lib/deep-link";
import type { NotificationItem } from "@/features/notifications/api/parse";

function fcmConfigured(): boolean {
  return Boolean(
    clientEnv.NEXT_PUBLIC_FCM_VAPID_KEY &&
    clientEnv.NEXT_PUBLIC_FCM_API_KEY &&
    clientEnv.NEXT_PUBLIC_FCM_PROJECT_ID &&
    clientEnv.NEXT_PUBLIC_FCM_MESSAGING_SENDER_ID &&
    clientEnv.NEXT_PUBLIC_FCM_APP_ID,
  );
}

/** Enregistre le service worker FCM et écoute les clics de notifications. */
export function FcmBootstrap() {
  const router = useRouter();

  useEffect(() => {
    if (!fcmConfigured() || typeof window === "undefined") return;

    const register = async () => {
      const { initializeApp } = await import("firebase/app");
      const { getMessaging, onMessage, isSupported } =
        await import("firebase/messaging");
      if (!(await isSupported())) return;

      const params = new URLSearchParams({
        apiKey: clientEnv.NEXT_PUBLIC_FCM_API_KEY ?? "",
        authDomain: `${clientEnv.NEXT_PUBLIC_FCM_PROJECT_ID}.firebaseapp.com`,
        projectId: clientEnv.NEXT_PUBLIC_FCM_PROJECT_ID ?? "",
        messagingSenderId: clientEnv.NEXT_PUBLIC_FCM_MESSAGING_SENDER_ID ?? "",
        appId: clientEnv.NEXT_PUBLIC_FCM_APP_ID ?? "",
      });

      await navigator.serviceWorker.register(`/api/fcm-sw?${params.toString()}`);

      const app = initializeApp({
        apiKey: clientEnv.NEXT_PUBLIC_FCM_API_KEY,
        authDomain: `${clientEnv.NEXT_PUBLIC_FCM_PROJECT_ID}.firebaseapp.com`,
        projectId: clientEnv.NEXT_PUBLIC_FCM_PROJECT_ID,
        messagingSenderId: clientEnv.NEXT_PUBLIC_FCM_MESSAGING_SENDER_ID,
        appId: clientEnv.NEXT_PUBLIC_FCM_APP_ID,
      });
      const messaging = getMessaging(app);

      onMessage(messaging, (payload) => {
        const data = (payload.data ?? {}) as Record<string, unknown>;
        const synthetic: NotificationItem = {
          id: typeof data.id === "string" ? data.id : crypto.randomUUID(),
          notification_type: typeof data.type === "string" ? data.type : "push.generic",
          title: payload.notification?.title ?? "MULTI-TECH",
          body: payload.notification?.body ?? "",
          data_json: data,
          read_at: null,
          created_at: new Date().toISOString(),
        };
        const href = notificationHref(synthetic);
        if (href) router.push(href);
      });
    };

    void register();
  }, [router]);

  return null;
}
