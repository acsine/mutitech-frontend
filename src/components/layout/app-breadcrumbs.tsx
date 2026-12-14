"use client";

import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { usePathname } from "@/navigation";
import { buildBreadcrumbPlan } from "@/lib/navigation/breadcrumb-routes";
import { cn } from "@/lib/cn";

/**
 * Fil d’Ariane dérivé de l’URL courante (parcours client, technicien, admin).
 */
export function AppBreadcrumbs({ className }: { className?: string }) {
  const pathname = usePathname();
  const t = useTranslations("Breadcrumb");
  const plan = buildBreadcrumbPlan(pathname);

  if (plan.crumbs.length < 2) {
    return null;
  }

  const items = plan.crumbs.map((crumb, index) => ({
    label: t(crumb.labelKey),
    href: index < plan.crumbs.length - 1 ? crumb.href : undefined,
  }));

  return (
    <Breadcrumbs
      className={cn("min-w-0 max-w-full", className)}
      ariaLabel={t("ariaLabel")}
      items={items}
    />
  );
}