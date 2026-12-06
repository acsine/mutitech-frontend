"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { Logo } from "@/components/ui/logo";
import { useSessionStore } from "@/features/auth/store/session";
import { useDeclareHref } from "@/features/client-journey/hooks/use-declare-href";

/**
 * Pied de page de l’accueil public — liens utiles et mentions.
 */
export function LandingFooter() {
  const t = useTranslations("ClientJourney.footer");
  const tAuth = useTranslations("Home");
  const user = useSessionStore((s) => s.user);
  const declareHref = useDeclareHref();
  const year = new Date().getFullYear();

  const linkClass =
    "inline-flex min-h-11 items-center text-sm text-ink-secondary transition-colors hover:text-brand-strong";

  return (
    <footer
      className="app-page-inset border-t border-hairline bg-surface/95 pb-10 pt-10 lg:pb-14 lg:pt-12"
      role="contentinfo"
    >
      <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] lg:gap-8">
        <div className="space-y-3">
          <Logo onDark={false} />
          <p className="max-w-sm text-sm leading-relaxed text-muted">{t("tagline")}</p>
          <p className="text-xs text-muted">{t("coverage")}</p>
        </div>

        <nav aria-labelledby="footer-services-title" className="space-y-3">
          <h2 id="footer-services-title" className="text-sm font-bold text-ink-primary">
            {t("servicesTitle")}
          </h2>
          <ul className="flex flex-col gap-1">
            <li>
              <Link href="/techniciens" className={linkClass}>
                {t("linkTechnicians")}
              </Link>
            </li>
            <li>
              <Link href={declareHref} className={linkClass}>
                {t("linkDeclare")}
              </Link>
            </li>
            <li>
              <Link href="/demandes" className={linkClass}>
                {t("linkRequests")}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-account-title" className="space-y-3">
          <h2 id="footer-account-title" className="text-sm font-bold text-ink-primary">
            {t("accountTitle")}
          </h2>
          <ul className="flex flex-col gap-1">
            {user ? (
              <li>
                <Link href="/profil" className={linkClass}>
                  {t("linkProfile")}
                </Link>
              </li>
            ) : (
              <>
                <li>
                  <Link href="/connexion" className={linkClass}>
                    {tAuth("ctaLogin")}
                  </Link>
                </li>
                <li>
                  <Link href="/inscription" className={linkClass}>
                    {tAuth("ctaRegister")}
                  </Link>
                </li>
              </>
            )}
            <li>
              <Link href="/technicien/candidature" className={linkClass}>
                {t("linkTechnicianApply")}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-legal-title" className="space-y-3">
          <h2 id="footer-legal-title" className="text-sm font-bold text-ink-primary">
            {t("legalTitle")}
          </h2>
          <ul className="flex flex-col gap-1">
            <li>
              <a href={`mailto:${t("contactEmail")}`} className={linkClass}>
                {t("linkContact")}
              </a>
            </li>
            <li>
              <span className="text-sm text-muted">{t("legalComingSoon")}</span>
            </li>
          </ul>
        </nav>
      </div>

      <p className="mt-10 border-t border-hairline pt-6 text-center text-xs text-muted lg:text-left">
        {t("copyright", { year })}
      </p>
    </footer>
  );
}