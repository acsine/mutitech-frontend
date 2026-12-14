"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/cn";

type AuthFormMaxWidth = "md" | "lg" | "xl" | "2xl" | "3xl" | "panel";

const FORM_MAX_WIDTH: Record<AuthFormMaxWidth, string> = {
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  /** Occupe toute la colonne formulaire (avec les marges horizontales du shell). */
  panel: "max-w-none",
};

/**
 * Coque auth : formulaire seul sur mobile, image + formulaire sur grand écran (hauteur fixe, pas de scroll page).
 */
export function AuthShell({
  children,
  formMaxWidth = "md",
  verticalAlign = "top",
}: {
  children: ReactNode;
  formMaxWidth?: AuthFormMaxWidth;
  /** top : flux scroll (inscription) ; center : formulaire court centré sur grand écran. */
  verticalAlign?: "top" | "center";
}) {
  const t = useTranslations("Auth.shell");

  return (
    <div className="min-h-dvh bg-background lg:h-dvh lg:max-h-dvh lg:overflow-hidden lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside
        className="relative hidden h-full min-h-0 overflow-hidden lg:flex lg:flex-col"
        aria-hidden
      >
        <Image
          src="/landing/hero-technicien.png"
          alt=""
          fill
          priority
          sizes="(min-width: 1280px) 42vw, (min-width: 1024px) 38vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-ink-primary/55" />
        <div className="relative z-10 flex h-full min-h-0 flex-col justify-between p-8 text-white lg:p-10">
          <Link href="/accueil" className="inline-flex w-fit">
            <Logo onDark />
          </Link>
          <div className="space-y-3 pb-4 lg:space-y-4 lg:pb-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/80">
              {t("panelEyebrow")}
            </p>
            <h2 className="max-w-md text-3xl font-bold leading-tight xl:text-4xl">
              {t("panelTitle")}
            </h2>
            <p className="max-w-sm text-base leading-relaxed text-white/90">
              {t("panelLead")}
            </p>
          </div>
        </div>
      </aside>

      <div className="scrollbar-integrated flex min-h-dvh flex-col overflow-y-auto lg:h-dvh lg:max-h-dvh lg:min-h-0 lg:bg-canvas">
        <header className="sticky top-0 z-10 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-hairline bg-canvas/90 px-4 py-3 backdrop-blur-sm pt-[max(0.5rem,env(safe-area-inset-top))] lg:justify-end lg:px-10 lg:py-4 xl:px-14">
          <Link href="/accueil" className="shrink-0 lg:hidden" aria-label={t("backHome")}>
            <Logo />
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <LocaleSwitcher size="compact" />
            <Link
              href="/accueil"
              className="min-h-10 rounded-[var(--radius-md)] border border-hairline bg-surface px-3 py-2 text-[0.8125rem] font-semibold text-ink-primary hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong sm:min-h-11 sm:px-4"
            >
              {t("backHome")}
            </Link>
          </div>
        </header>
        <main
          id="contenu-principal"
          className={cn(
            "flex w-full flex-col px-4 pb-8 pt-6 sm:pb-10 sm:pt-8 lg:px-12 lg:pb-10 xl:px-16",
            verticalAlign === "center" && "lg:flex-1 lg:justify-center lg:pt-6 lg:pb-12",
            verticalAlign === "top" && "lg:pt-10",
          )}
        >
          <div className={`mx-auto w-full ${FORM_MAX_WIDTH[formMaxWidth]}`}>{children}</div>
        </main>
      </div>
    </div>
  );
}