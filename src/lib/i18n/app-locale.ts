import { routing } from "@/i18n/routing";

export type AppLocale = (typeof routing.locales)[number];

/** Langue interface supportée à partir d’une chaîne arbitraire (compte API, URL). */
export function normalizeAppLocale(value: string | null | undefined): AppLocale {
  const raw = (value ?? "").trim().toLowerCase();
  if (raw === "en" || raw.startsWith("en-")) return "en";
  return "fr";
}

export function resolveAuthNavigationLocale(
  userLocale: string | null | undefined,
  currentLocale: string,
): AppLocale {
  if (userLocale) return normalizeAppLocale(userLocale);
  return normalizeAppLocale(currentLocale);
}