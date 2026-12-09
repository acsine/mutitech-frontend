import { routing } from "@/i18n/routing";
import { routeNeedsRefreshCookie } from "@/features/auth/lib/roles";

function localizedPath(path: string, locale: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (routing.localePrefix === "as-needed" && locale === routing.defaultLocale) {
    return normalized;
  }
  return `/${locale}${normalized}`;
}

/**
 * Après login / OTP : navigation complète si le middleware exige le cookie refresh,
 * sinon le routeur client peut suffire (/accueil public client).
 */
export function navigateAfterAuth(
  path: string,
  locale: string,
  router: { refresh: () => void; replace: (href: string) => void },
): void {
  if (routeNeedsRefreshCookie(path)) {
    window.location.assign(localizedPath(path, locale));
    return;
  }
  router.refresh();
  router.replace(path);
}