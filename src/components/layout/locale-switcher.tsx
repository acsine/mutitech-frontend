"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/navigation";
import { cn } from "@/lib/cn";
import type { AppLocale } from "@/lib/i18n/app-locale";
import { usePersistLocalePreference } from "@/features/profile/hooks/use-persist-locale-preference";

const LOCALES: readonly AppLocale[] = ["fr", "en"];

const LOCALE_FLAG: Record<AppLocale, string> = {
  fr: "🇫🇷",
  en: "🇬🇧",
};

/** Bascule FR / EN en conservant la route courante (cookie next-intl). */
export function LocaleSwitcher({
  className,
  size = "default",
}: {
  className?: string;
  size?: "default" | "compact";
}) {
  const t = useTranslations("Common");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const persistLocale = usePersistLocalePreference();

  return (
    <div
      role="group"
      aria-label={t("localeGroupAria")}
      className={cn(
        "inline-flex rounded-[var(--radius-md)] border border-hairline bg-surface p-0.5 shadow-[var(--shadow-1)]",
        className,
      )}
    >
      {LOCALES.map((code) => {
        const active = locale === code;
        const label = code === "fr" ? t("localeFrLabel") : t("localeEnLabel");
        return (
          <button
            key={code}
            type="button"
            className={cn(
              "inline-flex items-center justify-center rounded-[var(--radius-sm)]",
              size === "compact"
                ? "min-h-9 min-w-9 px-1 text-base leading-none sm:min-h-10 sm:min-w-10 sm:text-[1.125rem]"
                : "min-h-11 min-w-11 px-2 text-xl leading-none sm:min-w-12",
              active
                ? "bg-brand-strong ring-2 ring-brand-strong ring-offset-1 ring-offset-surface"
                : "opacity-80 hover:bg-brand-surface hover:opacity-100",
            )}
            aria-pressed={active}
            aria-label={label}
            title={label}
            onClick={() => {
              if (active) return;
              void persistLocale(code);
              router.replace(pathname, { locale: code });
            }}
          >
            <span aria-hidden>{LOCALE_FLAG[code]}</span>
          </button>
        );
      })}
    </div>
  );
}