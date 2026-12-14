"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/navigation";
import { normalizeAppLocale } from "@/lib/i18n/app-locale";
import { useAuthReady } from "@/features/auth/hooks/use-auth-ready";
import { useSessionStore } from "@/features/auth/store/session";

/**
 * Aligne l’URL / messages next-intl sur `user.locale` après chargement de session.
 */
export function LocalePreferenceSync() {
  const authReady = useAuthReady();
  const user = useSessionStore((s) => s.user);
  const uiLocale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const syncedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!authReady || !user?.locale) return;
    const preferred = normalizeAppLocale(user.locale);
    const current = normalizeAppLocale(uiLocale);
    if (preferred === current) {
      syncedRef.current = null;
      return;
    }
    const key = `${user.id}:${preferred}`;
    if (syncedRef.current === key) return;
    syncedRef.current = key;
    router.replace(pathname, { locale: preferred });
  }, [authReady, user?.id, user?.locale, uiLocale, pathname, router]);

  return null;
}