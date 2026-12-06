"use client";

import { useTranslations } from "next-intl";
import { Briefcase, ClipboardList, MapPinned, UserCircle } from "lucide-react";
import { AppDesktopNav, type AppDesktopNavItem } from "@/components/layout/app-desktop-nav";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { ButtonLink } from "@/components/ui/button-link";

export function TechnicianDesktopNav() {
  const t = useTranslations("Technician.nav");
  const items: AppDesktopNavItem[] = [
    { href: "/technicien/demandes-proches", label: t("nearby"), icon: MapPinned },
    { href: "/technicien/missions", label: t("missions"), icon: Briefcase },
    { href: "/technicien/zone", label: t("zone"), icon: ClipboardList },
    {
      href: "/technicien/profil-public",
      label: t("publicProfile"),
      icon: UserCircle,
    },
  ];

  return (
    <AppDesktopNav
      logoHref="/technicien/demandes-proches"
      items={items}
      ariaLabel={t("desktopAria")}
      trailing={
        <>
          <LogoutButton variant="ghost" className="min-h-10 px-3" />
          <ButtonLink href="/technicien/statut" variant="secondary" className="min-h-10">
            {t("statusCta")}
          </ButtonLink>
        </>
      }
    />
  );
}