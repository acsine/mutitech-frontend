"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/navigation";
import { BlockingOverlay } from "@/components/ui/blocking-overlay";
import { useNavigationLoadingStore } from "@/lib/navigation/navigation-loading-store";

/**
 * Overlay plein écran pendant les changements de route (clic, historique, router.push).
 */
export function NavigationLoadingOverlay() {
  const t = useTranslations("Common");
  const pathname = usePathname();
  const pending = useNavigationLoadingStore((s) => s.depth > 0);
  const start = useNavigationLoadingStore((s) => s.start);
  const reset = useNavigationLoadingStore((s) => s.reset);

  useEffect(() => {
    reset();
  }, [pathname, reset]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }
      try {
        const next = new URL(href, window.location.href);
        if (next.origin !== window.location.origin) return;
        const current = new URL(window.location.href);
        if (next.pathname === current.pathname && next.search === current.search) return;
        start();
      } catch {
        /* href relatif invalide */
      }
    };

    const onPopState = () => {
      start();
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, [start]);

  useEffect(() => {
    if (!pending) return;
    const safety = window.setTimeout(() => reset(), 30_000);
    return () => window.clearTimeout(safety);
  }, [pending, reset]);

  return (
    <BlockingOverlay open={pending} label={t("pageLoading")} description={t("pageLoadingHint")} />
  );
}