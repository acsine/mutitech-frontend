"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";
import { Link, usePathname } from "@/navigation";
import { cn } from "@/lib/cn";

export type AppDesktopNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

/** Barre de navigation bureau partagée (client, technicien). */
export function AppDesktopNav({
  logoHref,
  items,
  trailing,
  overlay = false,
  ariaLabel,
}: {
  logoHref: string;
  items: AppDesktopNavItem[];
  trailing?: ReactNode;
  overlay?: boolean;
  ariaLabel: string;
}) {
  const pathname = usePathname();
  const navGlass =
    "border-b border-hairline/70 bg-background/72 backdrop-blur-md backdrop-saturate-150";

  return (
    <header
      className={cn(
        "sticky top-0 z-50 hidden lg:block",
        navGlass,
        overlay && "border-hairline/50",
      )}
    >
      <div className="app-page-inset flex w-full items-center gap-6 py-4">
        <Link href={logoHref} className="shrink-0">
          <Logo onDark={false} />
        </Link>
        <nav className="flex flex-1 justify-center gap-1" aria-label={ariaLabel}>
          {items.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "min-h-11 rounded-[var(--radius-md)] px-4 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-brand-surface text-brand-strong"
                    : "text-ink-secondary hover:bg-surface/60 hover:text-ink-primary",
                )}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        {trailing ? (
          <div className="flex shrink-0 items-center gap-2">{trailing}</div>
        ) : null}
      </div>
    </header>
  );
}