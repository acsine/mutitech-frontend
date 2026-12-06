"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { clientEnv } from "@/lib/env";
import { getOrCreateDeviceId } from "@/lib/api/device";
import { apiFetch } from "@/lib/api/client";

const CONSENT_KEY = "mt_push_consent";

function fcmConfigured(): boolean {
  return Boolean(
    clientEnv.NEXT_PUBLIC_FCM_VAPID_KEY &&
    clientEnv.NEXT_PUBLIC_FCM_API_KEY &&
    clientEnv.NEXT_PUBLIC_FCM_PROJECT_ID &&
    clientEnv.NEXT_PUBLIC_FCM_MESSAGING_SENDER_ID &&
    clientEnv.NEXT_PUBLIC_FCM_APP_ID,
  );
}

/** Propose l'enregistrement FCM après connexion, uniquement sur consentement explicite. */
export function PushConsentGate({ enabled }: { enabled: boolean }) {
  const t = useTranslations("Auth");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!enabled || !fcmConfigured()) return;
    try {
      const stored = window.localStorage.getItem(CONSENT_KEY);
      if (stored === "granted" || stored === "declined") return;
      setOpen(true);
    } catch {
      /* ignore */
    }
  }, [enabled]);

  const persist = async (granted: boolean) => {
    try {
      window.localStorage.setItem(CONSENT_KEY, granted ? "granted" : "declined");
    } catch {
      /* ignore */
    }
    if (!granted) return;

    const { initializeApp } = await import("firebase/app");
    const { getMessaging, getToken, isSupported } = await import("firebase/messaging");
    if (!(await isSupported())) return;

    const app = initializeApp({
      apiKey: clientEnv.NEXT_PUBLIC_FCM_API_KEY,
      authDomain: `${clientEnv.NEXT_PUBLIC_FCM_PROJECT_ID}.firebaseapp.com`,
      projectId: clientEnv.NEXT_PUBLIC_FCM_PROJECT_ID,
      messagingSenderId: clientEnv.NEXT_PUBLIC_FCM_MESSAGING_SENDER_ID,
      appId: clientEnv.NEXT_PUBLIC_FCM_APP_ID,
    });
    const messaging = getMessaging(app);
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return;

    const params = new URLSearchParams({
      apiKey: clientEnv.NEXT_PUBLIC_FCM_API_KEY ?? "",
      authDomain: `${clientEnv.NEXT_PUBLIC_FCM_PROJECT_ID}.firebaseapp.com`,
      projectId: clientEnv.NEXT_PUBLIC_FCM_PROJECT_ID ?? "",
      messagingSenderId: clientEnv.NEXT_PUBLIC_FCM_MESSAGING_SENDER_ID ?? "",
      appId: clientEnv.NEXT_PUBLIC_FCM_APP_ID ?? "",
    });
    await navigator.serviceWorker.register(`/api/fcm-sw?${params.toString()}`);
    const token = await getToken(messaging, {
      vapidKey: clientEnv.NEXT_PUBLIC_FCM_VAPID_KEY,
      serviceWorkerRegistration: await navigator.serviceWorker.ready,
    });
    await apiFetch("/api/v1/notifications/push-tokens", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        device_id: getOrCreateDeviceId(),
      }),
    });
  };

  if (!enabled || !fcmConfigured()) return null;

  return (
    <ConfirmDialog
      open={open}
      title={t("pushTitle")}
      description={t("pushDescription")}
      confirmLabel={t("pushAccept")}
      cancelLabel={t("pushDecline")}
      onConfirm={async () => {
        setOpen(false);
        await persist(true);
      }}
      onCancel={async () => {
        setOpen(false);
        await persist(false);
      }}
    />
  );
}
