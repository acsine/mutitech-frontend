import { serverEnv } from "@/lib/env";

export const REFRESH_COOKIE = serverEnv.AUTH_REFRESH_COOKIE_NAME;

export function refreshCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  };
}
