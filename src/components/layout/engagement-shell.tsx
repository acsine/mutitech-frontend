"use client";

import type { ReactNode } from "react";
import { Bell, Home, MessageCircle, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { BottomNav, type BottomNavItem } from "@/components/ui/bottom-nav";

/** Coque commune messagerie / notifications (phase F5). */
export function EngagementShell({ children }: { children: ReactNode }) {
  const t = useTranslations("EngagementNav");
  const nav: BottomNavItem[] = [
    { href: "/accueil", label: t("home"), icon: Home },
    { href: "/messages", label: t("messages"), icon: MessageCircle },
    { href: "/notifications", label: t("notifications"), icon: Bell },
    { href: "/profil", label: t("profile"), icon: User },
  ];
  return (
    <div className="min-h-dvh bg-background pb-20">
      <div className="mx-auto w-full max-w-lg px-4 pt-4">{children}</div>
      <BottomNav items={nav} />
    </div>
  );
}
