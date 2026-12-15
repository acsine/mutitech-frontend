import { clientEnv } from "@/lib/env";
import { parseApiProblem } from "@/lib/api/problem";
import type { SessionUser } from "@/features/auth/store/session";
import {
  getAccessToken,
  getSessionActions,
  sessionNeedsRefresh,
} from "@/features/auth/store/session";

const DEFAULT_TIMEOUT_MS = 30_000;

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

/** GET binaire authentifié (pièces chiffrées côté stockage). */
export async function apiFetchBlob(path: string): Promise<{ blob: Blob; mime: string }> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  const run = async (retry: boolean): Promise<{ blob: Blob; mime: string }> => {
    const headers = new Headers({ Accept: "*/*" });
    let token = getAccessToken();
    const { expiresAt } = getSessionActions();
    if (sessionNeedsRefresh(token, expiresAt)) {
      const refreshed = await refreshAccessToken();
      if (refreshed) token = refreshed;
    }
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(`${clientEnv.NEXT_PUBLIC_API_BASE_URL}${path}`, {
      method: "GET",
      headers,
      signal: controller.signal,
      credentials: "omit",
    });

    if (response.status === 401 && retry) {
      const refreshed = await refreshAccessToken();
      if (refreshed) return run(false);
    }

    if (!response.ok) {
      throw await parseApiProblem(response);
    }

    const mime = response.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
    return { blob: await response.blob(), mime };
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