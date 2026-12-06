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
}: {
  children: ReactNode;
  navItems: BottomNavItem[];
  layout?: AppShellLayout;
  header?: ReactNode;
}) {
  const isLanding = layout === "landing";
  const isWideViewport = layout === "wide";
  return (
    <div
      className={cn(
        "min-h-dvh bg-background",
        isLanding && "pb-20 lg:pb-0",
        isWideViewport && "pb-20 lg:flex lg:h-dvh lg:max-h-dvh lg:flex-col lg:overflow-hidden lg:pb-0",
        !isLanding && !isWideViewport && "pb-20 lg:pb-10",
      )}
    >
      {header ? (
        <div className={cn(isWideViewport && "shrink-0")}>{header}</div>
      ) : null}
      <main
        id="contenu-principal"
        className={cn(
          "mx-auto w-full",
          isLanding
            ? "max-w-none px-0 pt-0 lg:max-w-none"
            : "app-page-inset max-w-lg pt-4 lg:max-w-none lg:pt-8",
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
