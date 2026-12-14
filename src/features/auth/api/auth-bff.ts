import { buildDeviceInfo } from "@/lib/api/device";
import { parseFastApiDetail } from "@/lib/api/problem";
import type { components } from "@/lib/api/schema";
import type { OtpPurpose } from "@/features/auth/store/auth-flow";
import {
  flushPersistedSession,
  getSessionActions,
  type SessionUser,
} from "@/features/auth/store/session";

type LoginResponse = components["schemas"]["LoginResponse"];
type RegisterResponse = components["schemas"]["RegisterResponse"];
type OtpVerifyResponse = components["schemas"]["OtpVerifyResponse"];

type BffErrorBody = {
  message?: string;
  code?: string;
  retry_after_seconds?: number;
};

async function readBffError(response: Response): Promise<never> {
  let message = "Une erreur est survenue.";
  let retryAfter: number | undefined;
  try {
    const body = (await response.json()) as BffErrorBody;
    message = body.message ?? message;
    retryAfter = body.retry_after_seconds;
  } catch {
    const parsed = await parseFastApiDetail(response);
    message = parsed.message;
    retryAfter = parsed.retryAfterSeconds;
  }
  const error = new Error(message) as Error & {
    status?: number;
    retryAfterSeconds?: number;
  };
  error.status = response.status;
  error.retryAfterSeconds = retryAfter;
  throw error;
}

function applySessionFromLogin(body: LoginResponse): void {
  const actions = getSessionActions();
  actions.setSession({
    accessToken: body.access_token,
    expiresAt: Date.now() + body.expires_in * 1000,
    user: body.user as SessionUser,
  });
  // Évite d’attendre SessionHydrator après une connexion fraîche.
  actions.setAuthBootstrapDone(true);
  flushPersistedSession();
}

export async function bffLogin(payload: {
  email: string;
  password: string;
  totp_code?: string;
}): Promise<LoginResponse> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  if (!response.ok) await readBffError(response);
  const data = (await response.json()) as LoginResponse;
  applySessionFromLogin(data);
  return data;
}

export async function bffRegister(payload: {
  email: string;
  password: string;
  display_name: string;
  role: "client" | "technician";
  city: string;
  district: string;
  captcha_token: string;
  locale?: "fr" | "en";
}): Promise<RegisterResponse> {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    if (response.status === 409) {
      throw new Error("REGISTER_CONFLICT");
    }
    await readBffError(response);
  }
  return (await response.json()) as RegisterResponse;
}

export async function bffOtpRequest(payload: {
  email: string;
  purpose: OtpPurpose;
}): Promise<{ otp?: Record<string, unknown> }> {
  const response = await fetch("/api/auth/otp/request", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) await readBffError(response);
  return (await response.json()) as { otp?: Record<string, unknown> };
}

export async function bffOtpVerify(payload: {
  email: string;
  purpose: OtpPurpose;
  code: string;
}): Promise<OtpVerifyResponse> {
  const response = await fetch("/api/auth/otp/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    credentials: "include",
    body: JSON.stringify({
      ...payload,
      device: buildDeviceInfo(),
    }),
  });
  if (!response.ok) await readBffError(response);
  const data = (await response.json()) as OtpVerifyResponse & LoginResponse;
  if (data.access_token && data.user) {
    applySessionFromLogin(data);
  }
  return data;
}

export async function bffForgotPassword(
  email: string,
): Promise<{ otp?: Record<string, unknown> }> {
  const response = await fetch("/api/auth/password/forgot", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) await readBffError(response);
  return (await response.json()) as { otp?: Record<string, unknown> };
}

export async function bffResetPassword(payload: {
  email: string;
  reset_token: string;
  new_password: string;
}): Promise<void> {
  const response = await fetch("/api/auth/password/reset", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) await readBffError(response);
}

export async function bffChangePassword(payload: {
  current_password: string;
  new_password: string;
}): Promise<void> {
  const response = await fetch("/api/auth/password/change", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  if (!response.ok) await readBffError(response);
  await bffRefreshSession();
}

/** Vérifie la présence du cookie refresh (httpOnly) sans rotation de jeton. */
export async function bffHasRefreshCookie(): Promise<boolean> {
  const response = await fetch("/api/auth/session", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) return false;
  const body = (await response.json()) as { has_session?: boolean };
  return Boolean(body.has_session);
}

function shouldClearSessionOnRefreshFailure(status: number): boolean {
  return status === 401 || status === 403;
}

export async function bffRefreshSession(): Promise<boolean> {
  const response = await fetch("/api/auth/refresh", {
    method: "POST",
    credentials: "include",
  });
  if (response.status === 204) {
    getSessionActions().clearSession();
    return false;
  }
  if (!response.ok) {
    if (shouldClearSessionOnRefreshFailure(response.status)) {
      getSessionActions().clearSession();
    }
    return false;
  }
  const body = (await response.json()) as LoginResponse;
  applySessionFromLogin(body);
  return true;
}

export async function bffLogout(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
  getSessionActions().clearSession();
}

export async function bffLogoutAll(): Promise<void> {
  await fetch("/api/auth/logout-all", { method: "POST", credentials: "include" });
  getSessionActions().clearSession();
}
