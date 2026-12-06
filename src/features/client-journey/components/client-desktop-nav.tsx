"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { AppDesktopNav } from "@/components/layout/app-desktop-nav";
import { ButtonLink } from "@/components/ui/button-link";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

/** Barre supérieure bureau — remplace la bottom nav à partir de lg. */
export function ClientDesktopNav({
  items,
  declareHref,
  declareLabel,
  authSlot,
  overlay = false,
}: {
  items: NavItem[];
  declareHref: string;
  declareLabel: string;
  authSlot?: ReactNode;
  overlay?: boolean;
}) {
  return (
    <AppDesktopNav
      logoHref="/accueil"
      items={items}
      overlay={overlay}
      ariaLabel="Navigation principale"
      trailing={
        <>
          {authSlot}
          <ButtonLink href={declareHref}>{declareLabel}</ButtonLink>
        </>
      }
    />
  );
}