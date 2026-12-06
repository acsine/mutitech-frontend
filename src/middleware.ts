import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { scopeFromPath } from "@/features/auth/lib/roles";

const intlMiddleware = createMiddleware(routing);
const REFRESH_COOKIE = process.env.AUTH_REFRESH_COOKIE_NAME ?? "mt_refresh";

const PROTECTED_SCOPES = new Set(["technician", "admin"]);
const CLIENT_PROTECTED_PREFIXES = [
  "/declarer",
  "/demandes",
  "/profil",
  "/client",
  "/messages",
  "/notifications",
  "/avis",
];

export function middleware(request: NextRequest): NextResponse {
  const pathname = request.nextUrl.pathname;
  const scope = scopeFromPath(pathname.replace(/^\/(fr|en)/, "") || pathname);

  const needsAuth =
    (scope && PROTECTED_SCOPES.has(scope)) ||
    CLIENT_PROTECTED_PREFIXES.some(
      (prefix) =>
        pathname.replace(/^\/(fr|en)/, "").startsWith(prefix) ||
        pathname.startsWith(prefix),
    );

  if (needsAuth) {
    const hasSession = Boolean(request.cookies.get(REFRESH_COOKIE)?.value);
    if (!hasSession) {
      const login = new URL("/connexion", request.url);
      login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }
  }

  if (pathname.includes("/design") && process.env.NODE_ENV === "production") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
