"use client";

import type { ReactNode } from "react";
import { BottomNav, type BottomNavItem } from "@/components/ui/bottom-nav";
import { AppBreadcrumbs } from "@/components/layout/app-breadcrumbs";
import { cn } from "@/lib/cn";

type AppShellLayout = "default" | "landing" | "wide";

export function AppShell({
  children,
  navItems,
  layout = "default",
  header,
  mobileUtilityBar,
}: {
  children: ReactNode;
  navItems: BottomNavItem[];
  layout?: AppShellLayout;
  header?: ReactNode;
  /** Langue, notifications, etc. — sous le header bureau, au-dessus du contenu mobile. */
  mobileUtilityBar?: ReactNode;
}) {
  const isLanding = layout === "landing";
  const isWideViewport = layout === "wide";
  /** Mobile client : main scrollable (évite le blocage tactile quand le contenu dépasse l’écran). */
  const mobileScrollMain = !isLanding && !isWideViewport;

  return (
    <div
      className={cn(
        "max-w-full overflow-x-clip bg-background",
        mobileScrollMain &&
          "max-lg:flex max-lg:max-h-dvh max-lg:min-h-dvh max-lg:flex-col",
        isLanding && "min-h-dvh pb-20 lg:pb-0",
        isWideViewport && "min-h-dvh pb-20 lg:flex lg:h-dvh lg:max-h-dvh lg:flex-col lg:overflow-hidden lg:pb-0",
        !isLanding && !isWideViewport && "lg:min-h-dvh lg:pb-10",
      )}
    >
      {header ? (
        <div className={cn(isWideViewport && "shrink-0")}>{header}</div>
      ) : null}
      {mobileUtilityBar ? (
        <div className={cn(isWideViewport && "shrink-0")}>{mobileUtilityBar}</div>
      ) : null}
      <main
        id="contenu-principal"
        className={cn(
          "mx-auto min-w-0 w-full max-w-full",
          isLanding
            ? "max-w-none px-0 pt-0 lg:max-w-none"
            : "app-page-inset max-w-lg pt-4 lg:max-w-none lg:pt-8",
          mobileScrollMain &&
            "max-lg:min-h-0 max-lg:flex-1 max-lg:overflow-y-auto max-lg:overscroll-contain scrollbar-subtle max-lg:pb-[calc(5.5rem+env(safe-area-inset-bottom))]",
          isWideViewport &&
            "lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:overflow-hidden lg:pt-4 lg:pb-4",
        )}
      >
        {!isLanding ? (
          <div
            className={cn(
              isWideViewport ? "shrink-0" : "max-w-lg lg:max-w-none",
            )}
          >
            <AppBreadcrumbs className="mb-3 lg:mb-4" />
          </div>
        ) : null}
        {children}
      </main>
      <BottomNav items={navItems} className="lg:hidden" />
    </div>
  );
}
