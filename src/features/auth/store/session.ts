import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { components } from "@/lib/api/schema";

export type SessionUser = components["schemas"]["UserSummary"] & {
  /** Présent côté API ; aligner openapi lors de la prochaine génération. */
  locale?: string;
};

/** Clé localStorage — utilisée aussi dans les tests pour réinitialiser. */
export const SESSION_PERSIST_KEY = "mt-auth-session";

/** Marge avant expiration : on tente un refresh via cookie httpOnly. */
export const SESSION_REFRESH_BUFFER_MS = 120_000;

type SessionState = {
  accessToken: string | null;
  expiresAt: number | null;
  user: SessionUser | null;
  /** Fin du bootstrap session (cookie + refresh initial) — hors persistance. */
  authBootstrapDone: boolean;
  setSession: (payload: {
    accessToken: string;
    expiresAt: number;
    user: SessionUser;
  }) => void;
  clearSession: () => void;
  setAuthBootstrapDone: (done: boolean) => void;
};

type PersistedSession = Pick<SessionState, "accessToken" | "expiresAt" | "user">;

/**
 * Session client : persistance localStorage pour conserver le contexte après rechargement.
 * Le refresh token reste uniquement dans le cookie httpOnly (BFF).
 */
export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      accessToken: null,
      expiresAt: null,
      user: null,
      authBootstrapDone: false,
      setSession: ({ accessToken, expiresAt, user }) =>
        set({ accessToken, expiresAt, user }),
      clearSession: () => set({ accessToken: null, expiresAt: null, user: null }),
      setAuthBootstrapDone: (done) => set({ authBootstrapDone: done }),
    }),
    {
      name: SESSION_PERSIST_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedSession => ({
        accessToken: state.accessToken,
        expiresAt: state.expiresAt,
        user: state.user,
      }),
    },
  ),
);

export function getAccessToken(): string | null {
  return useSessionStore.getState().accessToken;
}

export function getSessionActions() {
  return useSessionStore.getState();
}

/** Écrit immédiatement la session en localStorage (avant rechargement complet post-login). */
export function flushPersistedSession(): void {
  if (typeof window === "undefined") return;
  const persist = useSessionStore.persist;
  if (persist && "persist" in persist && typeof persist.persist === "function") {
    persist.persist();
    return;
  }
  const { accessToken, expiresAt, user } = useSessionStore.getState();
  try {
    window.localStorage.setItem(
      SESSION_PERSIST_KEY,
      JSON.stringify({
        state: { accessToken, expiresAt, user },
        version: 0,
      }),
    );
  } catch {
    /* mode privé / quota */
  }
}

/**
 * Rafraîchissement proactif au bootstrap (cookie présent, jeton absent ou bientôt expiré).
 */
export function sessionShouldRefreshFromCookie(
  accessToken: string | null,
  expiresAt: number | null,
  now = Date.now(),
): boolean {
  if (!accessToken || !expiresAt) return true;
  return expiresAt <= now + SESSION_REFRESH_BUFFER_MS;
}

/**
 * Avant un appel API : refresh seulement si un jeton existe déjà et expire bientôt.
 * Sans jeton (hydratation localStorage en cours), on n’attend pas le BFF — évite les requêtes « pending ».
 */
export function sessionNeedsRefresh(
  accessToken: string | null,
  expiresAt: number | null,
  now = Date.now(),
): boolean {
  if (!accessToken || !expiresAt) return false;
  return expiresAt <= now + SESSION_REFRESH_BUFFER_MS;
}