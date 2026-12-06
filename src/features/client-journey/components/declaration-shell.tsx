"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { Logo } from "@/components/ui/logo";
import { AppBreadcrumbs } from "@/components/layout/app-breadcrumbs";

/**
 * Coque déclaration invitée : formulaire seul sur mobile, image + formulaire sur grand écran.
 */
export function DeclarationShell({
  children,
  imageSrc,
  imageAlt,
}: {
  children: ReactNode;
  imageSrc: string;
  imageAlt: string;
}) {
  const t = useTranslations("ClientJourney.declare");

  return (
    <div className="min-h-dvh bg-canvas lg:grid lg:h-dvh lg:max-h-dvh lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:overflow-hidden xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside
        className="relative hidden min-h-0 overflow-hidden lg:flex lg:flex-col"
        aria-labelledby="declare-panel-title"
      >
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="object-cover object-center transition-opacity duration-[var(--motion-normal)]"
        />
        <div className="absolute inset-0 bg-ink-primary/58" aria-hidden />
        <div className="relative z-10 flex h-full min-h-0 flex-col justify-between p-10 text-white">
          <Link href="/accueil" className="inline-flex w-fit">
            <Logo onDark />
          </Link>
          <div className="space-y-4 pb-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/80">
              {t("panelEyebrow")}
            </p>
            <h2 id="declare-panel-title" className="max-w-md text-3xl font-bold leading-tight xl:text-4xl">
              {t("panelTitle")}
            </h2>
            <p className="max-w-sm text-base leading-relaxed text-white/90">{t("panelLead")}</p>
          </div>
        </div>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col lg:h-full lg:min-h-0">
        <header className="hidden shrink-0 items-center justify-end px-10 py-4 lg:flex">
          <Link
            href="/accueil"
            className="inline-flex min-h-10 items-center text-sm font-semibold text-trust hover:underline"
          >
            {t("backHome")}
          </Link>
        </header>
        <main
          id="contenu-principal"
          className="mx-auto flex w-full max-w-lg min-h-0 flex-1 flex-col px-4 pb-10 pt-4 lg:mx-0 lg:max-w-none lg:overflow-hidden lg:px-10 lg:pb-0 lg:pt-2"
        >
          <AppBreadcrumbs className="mb-4 shrink-0" />
          {children}
        </main>
      </div>
    </div>
  );
}