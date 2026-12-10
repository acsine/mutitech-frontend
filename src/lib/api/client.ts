import createClient from "openapi-fetch";
import type { paths } from "@/lib/api/schema";
import { clientEnv } from "@/lib/env";
import { parseApiProblem } from "@/lib/api/problem";
import {
  getSessionActions,
  getAccessToken,
  sessionNeedsRefresh,
  type SessionUser,
} from "@/features/auth/store/session";

const DEFAULT_TIMEOUT_MS = 15_000;

let refreshInFlight: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    try {
      const res = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include",
      });
      if (res.status === 204) {
        getSessionActions().clearSession();
        return null;
      }
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          getSessionActions().clearSession();
        }
        return null;
      }
      const body = (await res.json()) as {
        access_token: string;
        expires_in: number;
        user: unknown;
      };
      getSessionActions().setSession({
        accessToken: body.access_token,
        expiresAt: Date.now() + body.expires_in * 1000,
        user: body.user as SessionUser,
      });
      return body.access_token;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

export const apiClient = createClient<paths>({
  baseUrl: clientEnv.NEXT_PUBLIC_API_BASE_URL,
});

type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** Appel HTTP typé avec timeout, jeton, refresh unique et problem+json. */
export async function apiFetch<T>(
  path: string,
  init: RequestInit & { method?: ApiMethod; idempotencyKey?: string } = {},
): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  let token = getAccessToken();
  const { expiresAt } = getSessionActions();
  if (sessionNeedsRefresh(token, expiresAt)) {
    const refreshed = await refreshAccessToken();
    if (refreshed) token = refreshed;
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.idempotencyKey) headers.set("Idempotency-Key", init.idempotencyKey);

  const run = async (retry: boolean): Promise<T> => {
    const response = await fetch(`${clientEnv.NEXT_PUBLIC_API_BASE_URL}${path}`, {
      ...init,
      headers,
      signal: init.signal ?? controller.signal,
      credentials: "omit",
    });

    if (response.status === 401 && retry) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        headers.set("Authorization", `Bearer ${refreshed}`);
        return run(false);
      }
    }

    if (!response.ok) {
      throw await parseApiProblem(response);
    }

    if (response.status === 204) return undefined as T;
    const raw = await response.text();
    if (!raw.trim()) return undefined as T;
    return JSON.parse(raw) as T;
  };

  try {
    return await run(true);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Délai de requête dépassé. Vérifiez votre connexion.");
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}
