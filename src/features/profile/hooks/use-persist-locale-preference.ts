"use client";

import { useCallback } from "react";
import { apiFetch } from "@/lib/api/client";
import type { AppLocale } from "@/lib/i18n/app-locale";
import { useSessionStore } from "@/features/auth/store/session";

/** Enregistre la langue UI sur le compte (chat, e-mails futurs). */
export function usePersistLocalePreference() {
  return useCallback(async (locale: AppLocale) => {
    const { user, accessToken, expiresAt } = useSessionStore.getState();
    if (!user || !accessToken || !expiresAt) return;
    if (user.locale === locale) return;
    try {
      await apiFetch<unknown>("/api/v1/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale }),
      });
      useSessionStore.getState().setSession({
        accessToken,
        expiresAt,
        user: { ...user, locale },
      });
    } catch {
      /* l’UI reste sur la locale choisie via next-intl */
    }
  }, []);
}