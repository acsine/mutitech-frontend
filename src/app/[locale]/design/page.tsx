import { notFound } from "next/navigation";
import { DesignCatalog } from "./design-catalog";

/**
 * Hors prerender : le layout [locale] génère des params statiques, et une page
 * 100 % client faisait échouer `next build` (module introuvable pour /fr/design).
 * Absent en production (F-005 / UI-AUDIT) — le middleware redirige aussi /design.
 */
export const dynamic = "force-dynamic";

export default function DesignPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return <DesignCatalog />;
}
