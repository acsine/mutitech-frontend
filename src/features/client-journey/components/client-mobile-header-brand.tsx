"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/navigation";
import { Logo } from "@/components/ui/logo";
import { useSessionStore } from "@/features/auth/store/session";

/** Marque + titre de section pour la barre mobile client. */
export function ClientMobileHeaderBrand() {
  const t = useTranslations("ClientJourney.nav");
  const pathname = usePathname();
  const user = useSessionStore((s) => s.user);

  const sectionTitle = useMemo(() => {
    if (pathname === "/accueil" || pathname.startsWith("/accueil/")) {
      return t("home");
    }
    if (pathname.startsWith("/demandes")) {
      return t("requests");
    }
    if (pathname.startsWith("/techniciens")) {
      return t("technicians");
    }
    if (pathname.startsWith("/profil")) {
      return t("profile");
    }
    return t("mobileDefaultSection");
  }, [pathname, t]);

  const subtitle = useMemo(() => {
    if (user?.display_name?.trim()) {
      const first = user.display_name.trim().split(/\s+/)[0] ?? user.display_name.trim();
      return t("mobileHello", { name: first });
    }
    return t("mobileTagline");
  }, [user?.display_name, t]);

  return (
    <Link
      href="/accueil"
      className="flex min-w-0 items-center gap-2.5 rounded-[var(--radius-md)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong"
    >
      <Logo size="sm" variant="icon" className="shrink-0" />
      <span className="min-w-0">
        <span className="block truncate text-sm font-bold leading-tight text-ink-primary">
          {sectionTitle}
        </span>
        <span className="block truncate text-[0.6875rem] font-medium leading-snug text-muted">
          {subtitle}
        </span>
      </span>
    </Link>
  );
}