"use client";

import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";
import { BottomNav, type BottomNavItem } from "@/components/ui/bottom-nav";
import { SidebarNav, type SidebarItem } from "@/components/ui/sidebar-nav";
import { Link } from "@/navigation";
import { AppBreadcrumbs } from "@/components/layout/app-breadcrumbs";
import { cn } from "@/lib/cn";

/**
 * Coque bureau type ERP : barre latérale fixe + zone principale scrollable.
 * Mobile : navigation inférieure optionnelle (technicien).
 */
export function WorkspaceShell({
  brandHref,
  navItems,
  navAriaLabel,
  navSectionLabel,
  mobileNavItems,
  sidebarFooter,
  topBar,
  topBarLeading,
  children,
}: {
  brandHref: string;
  navItems: SidebarItem[];
  navAriaLabel: string;
  navSectionLabel?: string;
  mobileNavItems?: BottomNavItem[];
  sidebarFooter?: ReactNode;
  topBar?: ReactNode;
  topBarLeading?: ReactNode;
  children: ReactNode;
}) {
  const hasMobileNav = Boolean(mobileNavItems?.length);
  const showTopBar = topBarLeading || topBar;

  return (
    <div className="min-h-dvh bg-canvas lg:h-dvh lg:max-h-dvh lg:overflow-hidden">
      <div className="lg:grid lg:h-full lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden flex-col overflow-hidden border-r border-hairline bg-surface shadow-[var(--shadow-1)] lg:flex lg:h-full lg:max-h-dvh">
          <div className="shrink-0 border-b border-hairline px-5 py-5">
            <Link href={brandHref} className="inline-block">
              <Logo onDark={false} />
            </Link>
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-3 py-4">
            {navSectionLabel ? (
              <p className="mb-2 shrink-0 px-3 text-[11px] font-bold uppercase tracking-wider text-muted">
                {navSectionLabel}
              </p>
            ) : null}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <SidebarNav items={navItems} ariaLabel={navAriaLabel} />
            </div>
            {sidebarFooter ? (
              <div className="mt-4 shrink-0 border-t border-hairline pt-4">{sidebarFooter}</div>
            ) : null}
          </div>
        </aside>

        <div className="flex min-h-dvh flex-col lg:min-h-0 lg:h-full lg:overflow-y-auto lg:overscroll-contain">
          {showTopBar ? (
            <div className="sticky top-0 z-30 shrink-0 border-b border-hairline bg-surface/95 px-4 py-3 backdrop-blur-md sm:px-6">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">{topBarLeading}</div>
                {topBar ? <div className="flex shrink-0 items-center gap-3">{topBar}</div> : null}
              </div>
            </div>
          ) : null}
          <main
            id="contenu-principal"
            className={cn(
              "w-full flex-1",
              hasMobileNav ? "pb-24 lg:pb-0" : "",
            )}
          >
            <div
              className={cn(
                "app-page-inset py-5 lg:py-8",
                hasMobileNav ? "pb-6" : "pb-8",
              )}
            >
              <AppBreadcrumbs className="mb-4 lg:mb-5" />
              {children}
            </div>
          </main>
        </div>
      </div>
      {hasMobileNav ? <BottomNav items={mobileNavItems!} className="lg:hidden" /> : null}
    </div>
  );
}