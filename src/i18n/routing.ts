import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  localePrefix: "as-needed",
  /** Cookie NEXT_LOCALE > Accept-Language > defaultLocale (fr). */
  localeDetection: true,
});
