"use client";

import type { ReactNode } from "react";
import { Home, MessageCircle, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { BottomNav, type BottomNavItem } from "@/components/ui/bottom-nav";
import { NotificationBellLink } from "@/features/notifications";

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
      <div className="mx-auto flex w-full max-w-lg justify-end px-4 pt-3">
        <NotificationBellLink />
      </div>
      <div className="mx-auto w-full max-w-lg px-4 pt-2">{children}</div>
      <BottomNav items={nav} />
    </div>
  );
}
