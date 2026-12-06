"use client";

import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { useDeclareHref } from "@/features/client-journey/hooks/use-declare-href";
import { useSessionStore } from "@/features/auth/store/session";
import { buildDeclareHref } from "@/features/client-journey/lib/declare-entry";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PILOT_SPECIALTIES } from "@/lib/referential/pilot-specialties";
import { SPECIALTY_CATEGORY_MEDIA } from "@/features/client-journey/lib/specialty-category-media";
import { cn } from "@/lib/cn";

/** Grille « catégories de panne » avec photo, titre et description (landing). */
export function HomeCategoryGrid() {
  const t = useTranslations("ClientJourney.home");
  const reduce = useReducedMotion();
  const categoriesCtaHref = useDeclareHref();
  const user = useSessionStore((s) => s.user);
  const declareAuthenticated = user?.role === "client";

  return (
    <section
      aria-labelledby="categories-title"
      className="rounded-[var(--radius-xl)] border border-hairline bg-surface p-6 shadow-[var(--shadow-1)] lg:p-10"
    >
      <div className="flex flex-col gap-5 border-b border-hairline pb-6 lg:flex-row lg:items-end lg:justify-between lg:pb-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-strong">
            {t("categoriesEyebrow")}
          </p>
          <h2
            id="categories-title"
            className="mt-2 text-2xl font-bold text-ink-primary lg:text-3xl"
          >
            {t("categories")}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted lg:text-lg">
            {t("categoriesLead")}
          </p>
        </div>
        <ButtonLink
          href={categoriesCtaHref}
          variant="secondary"
          className="min-h-11 shrink-0 gap-2"
        >
          {t("categoriesCta")}
          <ArrowRight className="size-4" aria-hidden />
        </ButtonLink>
      </div>

      <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-12 xl:gap-7">
        {PILOT_SPECIALTIES.map((spec, index) => {
          const media = SPECIALTY_CATEGORY_MEDIA[spec.id];
          return (
            <motion.li
              key={spec.id}
              className={cn(
                "flex",
                media.featured
                  ? "sm:col-span-2 xl:col-span-6"
                  : "xl:col-span-4",
                spec.id === "mecanique" && "sm:col-span-2 xl:col-span-6 xl:col-start-4",
              )}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-48px" }}
              transition={{ duration: 0.28, delay: index * 0.05 }}
            >
              <Link
                href={buildDeclareHref({
                  specialtyId: spec.id,
                  authenticated: declareAuthenticated,
                })}
                className="group flex h-full w-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-hairline bg-canvas shadow-[var(--shadow-1)] transition-shadow duration-200 hover:shadow-[var(--shadow-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <div
                  className={cn(
                    "relative w-full shrink-0 overflow-hidden bg-surface",
                    media.featured
                      ? "aspect-[16/9] sm:aspect-[21/9]"
                      : "aspect-[16/10]",
                  )}
                >
                  <Image
                    src={media.src}
                    alt={t(media.altKey)}
                    fill
                    sizes={
                      media.featured
                        ? "(max-width: 1280px) 100vw, 560px"
                        : "(max-width: 1280px) 50vw, 380px"
                    }
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transform-none"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5 lg:p-6">
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-ink-primary sm:text-xl">
                      {spec.label}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted sm:text-base">
                      {t(media.descKey)}
                    </p>
                  </div>
                  <p className="mt-auto flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-strong">
                    <span>{t("categoryCardAction")}</span>
                    <ArrowRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none"
                      aria-hidden
                    />
                  </p>
                </div>

                <span className="sr-only">
                  {t("categoryLinkHint", { label: spec.label })}
                </span>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}