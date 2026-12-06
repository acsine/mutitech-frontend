"use client";

import type { ReactNode } from "react";
import { Header } from "@/components/ui/header";
import { PageTransition } from "@/components/layout/page-transition";
import { ProfileBackLink } from "./profile-back-link";

export function ProfileScreen({
  title,
  subtitle,
  backLabel,
  layout = "narrow",
  children,
}: {
  title: string;
  subtitle?: string;
  backLabel: string;
  /** narrow : sous-pages simples ; wide : grilles bureau (sécurité, etc.). */
  layout?: "narrow" | "wide";
  children: ReactNode;
}) {
  return (
    <PageTransition>
      <div
        className={
          layout === "wide"
            ? "w-full space-y-6 pb-8 lg:max-w-5xl xl:max-w-6xl"
            : "w-full space-y-4 pb-8 lg:max-w-3xl"
        }
      >
        <Header
          back={<ProfileBackLink href="/profil" label={backLabel} />}
          title={title}
          subtitle={subtitle}
        />
        {children}
      </div>
    </PageTransition>
  );
}
