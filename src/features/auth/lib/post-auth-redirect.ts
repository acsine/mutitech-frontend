import type { SessionUser } from "@/features/auth/store/session";
import { resolvePostAuthPath } from "@/features/auth/lib/post-auth";

const SAFE_RETURN_PREFIXES = [
  "/declarer",
  "/demandes",
  "/accueil",
  "/profil",
  "/techniciens",
  "/avis",
  "/messages",
  "/notifications",
] as const;

function pathnameWithoutLocale(path: string): string {
  const base = path.split("?")[0] ?? path;
  return base.replace(/^\/(fr|en)(?=\/|$)/, "") || "/";
}

/** Évite les redirections ouvertes après connexion ou vérification e-mail. */
export function sanitizeAuthReturnPath(path: string | null | undefined): string | null {
  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return null;
  }
  const pathname = pathnameWithoutLocale(path);
  const allowed = SAFE_RETURN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return allowed ? path : null;
}

export function resolveAfterAuth(
  user: SessionUser,
  returnTo: string | null | undefined,
  adminOpts?: { adminTotpAcknowledged?: boolean; adminPasswordChanged?: boolean },
): string {
  const safe = sanitizeAuthReturnPath(returnTo);
  if (safe && user.role === "client") {
    return safe;
  }
  return resolvePostAuthPath(user, adminOpts);
}