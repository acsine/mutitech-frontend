"use client";

import { useEffect, useRef } from "react";
import { bffHasRefreshCookie, bffRefreshSession } from "@/features/auth/api/auth-bff";
import {
  getSessionActions,
  sessionShouldRefreshFromCookie,
  useSessionStore,
} from "@/features/auth/store/session";

/**
 * Au démarrage : restaure la session depuis localStorage, puis renouvelle le jeton
 * via le cookie refresh si nécessaire (expiration proche ou jeton absent).
 */
export function SessionHydrator() {
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    void (async () => {
      try {
        const { accessToken, expiresAt } = useSessionStore.getState();
        const hasCookie = await bffHasRefreshCookie();

        if (!hasCookie) {
          if (accessToken || expiresAt) {
            getSessionActions().clearSession();
          }
          return;
        }

        if (!sessionShouldRefreshFromCookie(accessToken, expiresAt)) {
          return;
        }

        try {
          await bffRefreshSession();
        } catch {
          /* API indisponible : conserver le jeton mémoire/localStorage si présent */
        }
      } finally {
        useSessionStore.getState().setAuthBootstrapDone(true);
      }
    })();
  }, []);

  return null;
}