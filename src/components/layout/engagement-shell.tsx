"use client";

import type { ReactNode } from "react";
import { Home, MessageCircle, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { BottomNav, type BottomNavItem } from "@/components/ui/bottom-nav";
import { NotificationBellLink } from "@/features/notifications";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { Link } from "@/navigation";
import { Logo } from "@/components/ui/logo";
import { MobileTopUtilityBar } from "@/components/layout/mobile-top-utility-bar";

/** Coque commune messagerie / notifications (phase F5). */
export function EngagementShell({ children }: { children: ReactNode }) {
  const t = useTranslations("EngagementNav");
  const nav: BottomNavItem[] = [
    { href: "/accueil", label: t("home"), icon: Home },
    { href: "/messages", label: t("messages"), icon: MessageCircle },
    { href: "/profil", label: t("profile"), icon: User },
  ];
  return (
    <div className="min-h-dvh bg-background pb-20">
      <MobileTopUtilityBar
        className="max-w-lg mx-auto w-full"
        leading={
          <Link
            href="/messages"
            className="flex min-w-0 items-center gap-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong"
          >
            <Logo size="sm" variant="icon" className="shrink-0" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold text-ink-primary">
                {t("messages")}
              </span>
              <span className="block truncate text-[0.6875rem] font-medium text-muted">
                MULTI-TECH
              </span>
            </span>
          </Link>
        }
        trailing={
          <>
            <LocaleSwitcher size="compact" />
            <NotificationBellLink />
          </>
        }
      />
      <div className="mx-auto w-full max-w-lg px-4 pt-3 app-page-inset">{children}</div>
      <BottomNav items={nav} />
    </div>
  );
}
