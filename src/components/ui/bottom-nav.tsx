"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export type BottomNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

/** Route la plus spécifique (évite d’activer `/technicien` sur toutes les sous-pages). */
function isBottomNavActive(
  pathname: string,
  href: string,
  items: BottomNavItem[],
): boolean {
  const matches = items.filter(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  if (matches.length === 0) return false;
  const best = matches.reduce((a, b) => (a.href.length >= b.href.length ? a : b));
  return best.href === href;
}

/** Navigation inférieure client / technicien (mobile d'abord). */
export function BottomNav({
  items,
  className,
}: {
  items: BottomNavItem[];
  className?: string;
}) {
  const pathname = usePathname();
  return (
    <nav
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-hairline/70 bg-background/85 backdrop-blur-md backdrop-saturate-150",
        className,
      )}
      aria-label="Navigation principale"
    >
      <ul className="mx-auto flex max-w-lg justify-between px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {items.map((item) => {
          const active = isBottomNavActive(pathname, item.href, items);
          const Icon = item.icon;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-md text-[11px] font-semibold",
                  active ? "text-brand-strong" : "text-muted",
                )}
              >
                <Icon className="size-5" aria-hidden />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
