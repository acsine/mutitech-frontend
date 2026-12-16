import { routing } from "@/i18n/routing";
import { assignWithNavigationLoading } from "@/lib/navigation/navigation-loading-store";

function localizedPath(path: string, locale: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (routing.localePrefix === "as-needed" && locale === routing.defaultLocale) {
    return normalized;
  }
  return `/${locale}${normalized}`;
}

/**
 * Après login / OTP : rechargement complet pour que le cookie httpOnly soit visible
 * au middleware avant toute route protégée (/technicien, /admin, /demandes, etc.).
 */
export function navigateAfterAuth(path: string, locale: string): void {
  assignWithNavigationLoading(localizedPath(path, locale));
}
