"use client";

import type { LucideIcon } from "lucide-react";
import { Link, usePathname } from "@/navigation";
import { cn } from "@/lib/cn";

export type SidebarItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Pour l’accueil `/technicien` ou `/admin` sans activer les sous-routes. */
  exact?: boolean;
};

function isNavActive(pathname: string, href: string, exact?: boolean): boolean {
  if (exact) {
    return pathname === href || pathname === `${href}/`;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Navigation latérale espace technicien / admin (bureau). */
export function SidebarNav({
  items,
  ariaLabel,
  onItemClick,
}: {
  items: SidebarItem[];
  ariaLabel: string;
  /** Ferme le tiroir mobile après navigation. */
  onItemClick?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={ariaLabel} className="space-y-0.5">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isNavActive(pathname, item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-semibold transition-[color,background,box-shadow] duration-200",
              active
                ? "bg-brand-strong text-white shadow-[var(--shadow-btn)]"
                : "text-ink-secondary hover:bg-canvas hover:text-ink-primary",
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
