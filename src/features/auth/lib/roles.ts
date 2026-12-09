/** Rôles exposés par l'API — autorité backend ; l'UI masque seulement. */
export type AppRole =
  "client" | "technician" | "admin_moderator" | "admin_principal" | "guest";

const ADMIN_PREFIX = "admin";

export function isAdminRole(role: string): boolean {
  return role.startsWith(ADMIN_PREFIX);
}

export function isTechnicianRole(role: string): boolean {
  return role === "technician";
}

export function isClientRole(role: string): boolean {
  return role === "client";
}

export function homePathForRole(role: string): string {
  if (isAdminRole(role)) return "/admin";
  if (isTechnicianRole(role)) return "/technicien";
  return "/accueil";
}

export type RouteScope = "public" | "auth" | "client" | "technician" | "admin";

const AUTH_PATHS = new Set([
  "/connexion",
  "/inscription",
  "/verification-email",
  "/mot-de-passe-oublie",
  "/reinitialiser-mot-de-passe",
  "/bienvenue",
  "/auth/login",
  "/auth/register",
]);

const ADMIN_ONBOARDING = new Set(["/admin/premiere-connexion", "/admin/totp"]);

/** Déduit le périmètre d'une route pour le middleware. */
export function scopeFromPath(pathname: string): RouteScope | null {
  const base = pathname.replace(/\?.*$/, "");
  if (ADMIN_ONBOARDING.has(base)) return "auth";
  if (base.startsWith("/admin")) return "admin";
  if (base.startsWith("/technicien") || base.startsWith("/technician")) {
    return "technician";
  }
  if (
    base.startsWith("/declarer") ||
    base.startsWith("/demandes") ||
    base.startsWith("/client") ||
    base.startsWith("/profil") ||
    base.startsWith("/messages") ||
    base.startsWith("/notifications") ||
    base.startsWith("/avis")
  ) {
    return "client";
  }
  if (base.startsWith("/auth") || AUTH_PATHS.has(base)) return "auth";
  const publicPrefixes = [
    "/accueil",
    "/suivi",
    "/techniciens",
    "/bienvenue",
    "/public",
  ];
  if (
    base === "/" ||
    publicPrefixes.some((prefix) => base === prefix || base.startsWith(`${prefix}/`))
  ) {
    return "public";
  }
  return null;
}

export function isAuthScreen(pathname: string): boolean {
  return scopeFromPath(pathname) === "auth";
}

/** Vrai si la route est protégée par le middleware via le cookie refresh (aligné middleware.ts). */
export function routeNeedsRefreshCookie(pathname: string): boolean {
  const base = pathname.replace(/^\/(fr|en)/, "").split("?")[0] ?? pathname;
  const scope = scopeFromPath(base);
  if (scope && (scope === "technician" || scope === "admin")) {
    return true;
  }
  const clientPrefixes = [
    "/declarer",
    "/demandes",
    "/profil",
    "/client",
    "/messages",
    "/notifications",
    "/avis",
  ];
  return clientPrefixes.some(
    (prefix) => base === prefix || base.startsWith(`${prefix}/`),
  );
}
