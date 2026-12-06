"use client";

import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/button-link";

export function BienvenueCtas() {
  const t = useTranslations("Home");
  return (
    <div className="flex flex-col gap-3">
      <ButtonLink href="/connexion" fullWidth>
        {t("ctaLogin")}
      </ButtonLink>
      <ButtonLink href="/inscription" fullWidth variant="secondary">
        {t("ctaRegister")}
      </ButtonLink>
    </div>
  );
}