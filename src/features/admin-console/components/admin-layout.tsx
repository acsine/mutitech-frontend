"use client";

import type { ReactNode } from "react";
import {
  Activity,
  BookOpen,
  ClipboardList,
  Flag,
  LayoutDashboard,
  Scale,
  Settings,
  Shield,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { useSessionStore } from "@/features/auth/store/session";
import { LogoutButton } from "@/features/auth/components/logout-button";
import type { SidebarItem } from "@/components/ui/sidebar-nav";
import { AdminGuard } from "./admin-guard";
import { NotificationBellLink } from "@/features/notifications";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";

function AdminUserChip() {
  const user = useSessionStore((s) => s.user);
  if (!user) return null;
  const initial = (user.display_name ?? user.email ?? "A").slice(0, 1).toUpperCase();
  return (
    <div
      className="flex items-center gap-2 rounded-full border border-hairline bg-surface py-1 pl-1 pr-2 text-sm sm:px-3 sm:py-1.5"
      title={user.display_name ?? user.email ?? undefined}
    >
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-trust-soft text-sm font-semibold text-trust"
        aria-hidden
      >
        {initial}
      </span>
      <div className="hidden min-w-0 text-left sm:block">
        <p className="truncate font-semibold text-ink-primary">
          {user.display_name ?? user.email}
        </p>
        <p className="text-xs text-muted">{user.role}</p>
      </div>
    </div>
  );
}

function AdminShellContent({ children }: { children: ReactNode }) {
  const t = useTranslations("Admin.nav");
  const role = useSessionStore((s) => s.user?.role);
  const items: SidebarItem[] = [
    { href: "/admin", label: t("home"), icon: LayoutDashboard, exact: true },
    { href: "/admin/candidatures", label: t("candidatures"), icon: Shield },
    { href: "/admin/demandes", label: t("requests"), icon: ClipboardList },
    { href: "/admin/utilisateurs", label: t("users"), icon: Users },
    { href: "/admin/retraits", label: t("withdrawals"), icon: Wallet },
    { href: "/admin/litiges", label: t("disputes"), icon: Scale },
    { href: "/admin/moderation", label: t("moderation"), icon: Flag },
    { href: "/admin/parametres", label: t("settings"), icon: Settings },
    { href: "/admin/journal", label: t("audit"), icon: BookOpen },
    { href: "/admin/kpi", label: t("kpi"), icon: Activity },
    ...(role === "admin_principal"
      ? [{ href: "/admin/administrateurs", label: t("admins"), icon: UserCog }]
      : []),
  ];
  return (
    <WorkspaceShell
      brandHref="/admin"
      navItems={items}
      navAriaLabel={t("shellTitle")}
      navSectionLabel={t("menuLabel")}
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
          <div className="hidden sm:flex">
            <AdminUserChip />
          </div>
        </>
      }
    >
      {children}
    </WorkspaceShell>
  );
}

export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminGuard>
      <AdminShellContent>{children}</AdminShellContent>
    </AdminGuard>
  );
}

export function AdminPrincipalLayout({ children }: { children: ReactNode }) {
  return (
    <AdminGuard principalOnly>
      <AdminShellContent>{children}</AdminShellContent>
    </AdminGuard>
  );
}