"use client";

import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";

/** Bandeau d’information sur l’usage de la localisation (maquette 2). */
export function LocationInfoBanner({ cityName }: { cityName?: string }) {
  const t = useTranslations("Profile");
  const city = cityName?.split(" ")[0]?.replace(/[()]/g, "") ?? t("defaultCity");
  return (
    <div className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-trust/15 bg-trust-soft p-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-trust-soft text-trust">
        <ShieldCheck className="size-4" aria-hidden />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-bold text-trust">{t("locationBannerTitle")}</p>
        <p className="text-[13px] leading-snug text-trust/90">
          {t("locationBannerBody", { city })}
        </p>
      </div>
    </div>
  );
}
