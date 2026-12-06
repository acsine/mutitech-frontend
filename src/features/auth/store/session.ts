import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { components } from "@/lib/api/schema";

export type SessionUser = components["schemas"]["UserSummary"];

/** Clé localStorage — utilisée aussi dans les tests pour réinitialiser. */
export const SESSION_PERSIST_KEY = "mt-auth-session";

/** Marge avant expiration : on tente un refresh via cookie httpOnly. */
export const SESSION_REFRESH_BUFFER_MS = 120_000;

type SessionState = {
  accessToken: string | null;
  expiresAt: number | null;
  user: SessionUser | null;
  setSession: (payload: {
    accessToken: string;
    expiresAt: number;
    user: SessionUser;
  }) => void;
  clearSession: () => void;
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
      setSession: ({ accessToken, expiresAt, user }) =>
        set({ accessToken, expiresAt, user }),
      clearSession: () => set({ accessToken: null, expiresAt: null, user: null }),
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

/** Indique si le jeton en cache doit être renouvelé avant les appels API. */
export function sessionNeedsRefresh(
  accessToken: string | null,
  expiresAt: number | null,
  now = Date.now(),
): boolean {
  if (!accessToken || !expiresAt) return true;
  return expiresAt <= now + SESSION_REFRESH_BUFFER_MS;
}