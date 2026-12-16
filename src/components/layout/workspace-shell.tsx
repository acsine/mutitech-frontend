"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/ui/logo";
import { BottomNav, type BottomNavItem } from "@/components/ui/bottom-nav";
import { SidebarNav, type SidebarItem } from "@/components/ui/sidebar-nav";
import { Link, usePathname } from "@/navigation";
import { AppBreadcrumbs } from "@/components/layout/app-breadcrumbs";
import { cn } from "@/lib/cn";

type WorkspaceSidebarProps = {
  brandHref: string;
  navItems: SidebarItem[];
  navAriaLabel: string;
  navSectionLabel?: string;
  sidebarFooter?: ReactNode;
  onNavigate?: () => void;
};

function WorkspaceSidebar({
  brandHref,
  navItems,
  navAriaLabel,
  navSectionLabel,
  sidebarFooter,
  onNavigate,
}: WorkspaceSidebarProps) {
  return (
    <>
      <div className="shrink-0 border-b border-hairline px-5 py-5">
        <Link href={brandHref} className="inline-block" onClick={onNavigate}>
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
          <SidebarNav items={navItems} ariaLabel={navAriaLabel} onItemClick={onNavigate} />
        </div>
        {sidebarFooter ? (
          <div className="mt-4 shrink-0 border-t border-hairline pt-4">{sidebarFooter}</div>
        ) : null}
      </div>
    </>
  );
}

/**
 * Coque bureau type ERP : barre latérale fixe + zone principale scrollable.
 * Mobile : tiroir latéral + navigation inférieure optionnelle (technicien).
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
  const t = useTranslations("Common");
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const hasMobileNav = Boolean(mobileNavItems?.length);
  const showTopBar = topBarLeading || topBar;

  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  useEffect(() => {
    closeMobileNav();
  }, [pathname, closeMobileNav]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMobileNav();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileNavOpen, closeMobileNav]);

  const sidebarProps: WorkspaceSidebarProps = {
    brandHref,
    navItems,
    navAriaLabel,
    navSectionLabel,
    sidebarFooter,
    onNavigate: closeMobileNav,
  };

  const menuButton = (
    <button
      type="button"
      className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-hairline bg-canvas text-ink-primary hover:bg-brand-surface lg:hidden"
      aria-expanded={mobileNavOpen}
      aria-controls="workspace-mobile-nav"
      aria-label={mobileNavOpen ? t("closeNavMenu") : t("openNavMenu")}
      onClick={() => setMobileNavOpen((open) => !open)}
    >
      {mobileNavOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
    </button>
  );

  return (
    <div className="min-h-dvh max-w-full overflow-x-clip bg-canvas lg:h-dvh lg:max-h-dvh lg:overflow-hidden">
      <div className="min-w-0 lg:grid lg:h-full lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden flex-col overflow-hidden border-r border-hairline bg-surface shadow-[var(--shadow-1)] lg:flex lg:h-full lg:max-h-dvh">
          <WorkspaceSidebar {...sidebarProps} />
        </aside>

        {mobileNavOpen ? (
          <button
            type="button"
            className="fixed inset-0 z-40 bg-ink-primary/45 lg:hidden"
            aria-label={t("closeNavMenu")}
            onClick={closeMobileNav}
          />
        ) : null}

        <aside
          id="workspace-mobile-nav"
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-[min(280px,88vw)] flex-col overflow-hidden border-r border-hairline bg-surface shadow-[var(--shadow-2)] transition-transform duration-200 ease-out lg:hidden",
            mobileNavOpen ? "translate-x-0" : "pointer-events-none -translate-x-full",
          )}
          aria-hidden={!mobileNavOpen}
        >
          <WorkspaceSidebar {...sidebarProps} />
        </aside>

        <div className="scrollbar-subtle flex min-h-dvh min-w-0 flex-col lg:min-h-0 lg:h-full lg:overflow-y-auto lg:overscroll-contain">
          <div className="sticky top-0 z-30 shrink-0 border-b border-hairline bg-surface/95 px-3 py-1.5 backdrop-blur-md sm:px-6 sm:py-2.5 pt-[max(0.375rem,env(safe-area-inset-top))]">
            <div className="flex h-12 min-h-0 flex-nowrap items-center gap-2 sm:h-14 sm:gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden sm:gap-2.5">
                {menuButton}
                {showTopBar ? (
                  <>
                    <Link
                      href={brandHref}
                      className="hidden shrink-0 rounded-[var(--radius-md)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong min-[420px]:inline-flex lg:hidden"
                      aria-label="MULTI-TECH"
                    >
                      <Logo size="sm" variant="icon" />
                    </Link>
                    {topBarLeading ? (
                      <div className="min-w-0 flex-1 truncate">{topBarLeading}</div>
                    ) : null}
                  </>
                ) : null}
              </div>
              {topBar ? (
                <div className="flex shrink-0 flex-nowrap items-center gap-1.5 sm:gap-2">
                  {topBar}
                </div>
              ) : null}
            </div>
          </div>
          <main
            id="contenu-principal"
            className={cn(
              "min-w-0 w-full max-w-full flex-1",
              hasMobileNav ? "pb-24 lg:pb-0" : "",
            )}
          >
            <div
              className={cn(
                "app-page-inset min-w-0 py-5 lg:py-8",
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