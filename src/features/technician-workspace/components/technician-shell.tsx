"use client";

import type { ReactNode } from "react";
import {
  Briefcase,
  ClipboardList,
  LayoutDashboard,
  MapPinned,
  UserCircle,
  Wallet,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { useSessionStore } from "@/features/auth/store/session";
import type { SidebarItem } from "@/components/ui/sidebar-nav";
import { NotificationBellLink } from "@/features/notifications";
import { AuthFlashToaster } from "@/features/auth/components/auth-flash-toaster";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { TechnicianWorkspaceGate } from "@/features/technician-workspace/components/technician-workspace-gate";
import { useTechnicianProfileQuery } from "@/features/technician-workspace/hooks/use-technician-profile";
import {
  canEditCandidature,
  hasOperationalTechnicianAccess,
} from "@/features/technician-workspace/lib/status";

function WorkspaceUserChip({ roleLabel }: { roleLabel: string }) {
  const user = useSessionStore((s) => s.user);
  if (!user) return null;
  const initial = (user.display_name ?? user.email ?? "?").slice(0, 1).toUpperCase();
  return (
    <div className="flex items-center gap-3 rounded-full border border-hairline bg-canvas pl-1 pr-4 py-1 shadow-[var(--shadow-1)]">
      <span
        className="flex size-9 items-center justify-center rounded-full bg-brand-strong text-sm font-bold text-white"
        aria-hidden
      >
        {initial}
      </span>
      <span className="hidden min-w-0 sm:block">
        <span className="block truncate text-sm font-semibold text-ink-primary">
          {user.display_name ?? user.email}
        </span>
        <span className="block text-[11px] font-medium text-muted">{roleLabel}</span>
      </span>
    </div>
  );
}

export function TechnicianShell({ children }: { children: ReactNode }) {
  const t = useTranslations("Technician.nav");
  const profileQ = useTechnicianProfileQuery();
  const operational = hasOperationalTechnicianAccess(profileQ.data?.status ?? "");

  const operationalNav: SidebarItem[] = [
    { href: "/technicien", label: t("dashboard"), icon: LayoutDashboard, exact: true },
    { href: "/technicien/demandes-proches", label: t("nearby"), icon: MapPinned },
    { href: "/technicien/missions", label: t("missions"), icon: Briefcase },
    { href: "/technicien/portefeuille", label: t("wallet"), icon: Wallet },
    { href: "/technicien/zone", label: t("zone"), icon: ClipboardList },
    { href: "/technicien/profil-public", label: t("publicProfile"), icon: UserCircle },
  ];

  const limitedNav: SidebarItem[] = [
    {
      href: "/technicien/statut",
      label: t("applicationStatus"),
      icon: LayoutDashboard,
      exact: true,
    },
    ...(profileQ.data && canEditCandidature(profileQ.data.status)
      ? [
          {
            href: "/technicien/candidature",
            label: t("application"),
            icon: ClipboardList,
          } satisfies SidebarItem,
        ]
      : []),
  ];

  const sidebarItems = operational ? operationalNav : limitedNav;
  const mobileNav = operational
    ? [
        { href: "/technicien", label: t("dashboard"), icon: LayoutDashboard },
        { href: "/technicien/demandes-proches", label: t("nearby"), icon: MapPinned },
        { href: "/technicien/missions", label: t("missions"), icon: Briefcase },
        { href: "/technicien/portefeuille", label: t("wallet"), icon: Wallet },
        { href: "/technicien/profil-public", label: t("publicProfile"), icon: UserCircle },
      ]
    : limitedNav.map((item) => ({
        href: item.href,
        label: item.label,
        icon: item.icon,
      }));

  return (
    <WorkspaceShell
      brandHref="/technicien"
      navItems={sidebarItems}
      navAriaLabel={t("desktopAria")}
      navSectionLabel={t("menuLabel")}
      mobileNavItems={mobileNav}
      sidebarFooter={
        <LogoutButton className="w-full justify-center border border-hairline" variant="secondary" />
      }
      topBarLeading={
        <p className="truncate text-sm font-semibold text-ink-primary lg:text-base">
          {t("workspaceTitle")}
        </p>
      }
      topBar={
        <>
          <LocaleSwitcher size="compact" />
          <NotificationBellLink />
          <div className="hidden sm:block">
            <WorkspaceUserChip roleLabel={t("roleLabel")} />
          </div>
        </>
      }
    >
      <AuthFlashToaster />
      <TechnicianWorkspaceGate>{children}</TechnicianWorkspaceGate>
    </WorkspaceShell>
  );
}