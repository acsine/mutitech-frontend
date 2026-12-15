"use client";

import type { ReactNode } from "react";
import { Home, List, LogIn, Users, Wrench } from "lucide-react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { ClientDesktopNav } from "@/features/client-journey/components/client-desktop-nav";
import { useFlushPendingDeclarations } from "@/features/client-journey/hooks/use-flush-pending-declarations";
import { isClientRole } from "@/features/auth/lib/roles";
import { useSessionStore } from "@/features/auth/store/session";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { ButtonLink } from "@/components/ui/button-link";
import { buildDeclareHref } from "@/features/client-journey/lib/declare-entry";
import { NotificationBellLink } from "@/features/notifications";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { MobileTopUtilityBar } from "@/components/layout/mobile-top-utility-bar";
import { ClientMobileHeaderBrand } from "@/features/client-journey/components/client-mobile-header-brand";

export function ClientShell({
  children,
  layout = "default",
}: {
  children: ReactNode;
  layout?: "default" | "landing" | "wide";
}) {
  const t = useTranslations("ClientJourney.nav");
  const tHome = useTranslations("ClientJourney.home");
  const tAuth = useTranslations("Home");
  const user = useSessionStore((s) => s.user);
  const declareHref = buildDeclareHref({
    authenticated: user?.role === "client",
  });
  useFlushPendingDeclarations();

  const showClientRequests = !user || isClientRole(user.role);

  const nav = [
    { href: "/accueil", label: t("home"), icon: Home },
    ...(showClientRequests
      ? [{ href: "/demandes", label: t("requests"), icon: List }]
      : []),
    { href: "/techniciens", label: t("technicians"), icon: Wrench },
    { href: "/profil", label: t("profile"), icon: Users },
  ];

  const authSlot = !user ? (
    <>
      <ButtonLink href="/connexion" variant="ghost" className="min-h-10 px-3 text-ink-secondary">
        {tAuth("ctaLogin")}
      </ButtonLink>
      <ButtonLink href="/inscription" variant="secondary" className="min-h-10">
        {tAuth("ctaRegister")}
      </ButtonLink>
    </>
  ) : (
    <LogoutButton variant="ghost" className="min-h-10 px-3" />
  );

  const header = (
    <ClientDesktopNav
      items={nav}
      declareHref={declareHref}
      declareLabel={tHome("declareCta")}
      authSlot={authSlot}
      localeSlot={<LocaleSwitcher />}
      bellSlot={user ? <NotificationBellLink /> : null}
      overlay={layout === "landing"}
    />
  );

  const mobileUtilityBar =
    layout === "landing" ? null : (
      <MobileTopUtilityBar
        leading={<ClientMobileHeaderBrand />}
        trailing={
          <>
            {!user ? (
              <ButtonLink
                href="/connexion"
                variant="ghost"
                className="size-10 shrink-0 p-0 sm:min-h-10 sm:w-auto sm:px-3"
                aria-label={tAuth("ctaLogin")}
              >
                <LogIn className="size-5 sm:hidden" aria-hidden />
                <span className="hidden text-xs font-semibold sm:inline">
                  {tAuth("ctaLogin")}
                </span>
              </ButtonLink>
            ) : null}
            <LocaleSwitcher size="compact" />
            {user ? <NotificationBellLink /> : null}
          </>
        }
      />
    );

  return (
    <AppShell
      navItems={nav}
      layout={layout === "wide" ? "wide" : layout}
      header={header}
      mobileUtilityBar={mobileUtilityBar}
    >
      {children}
    </AppShell>
  );
}
