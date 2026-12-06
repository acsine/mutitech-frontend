"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

/** Chargement client uniquement (brouillon localStorage + carte Leaflet). */
export const DeclarationWizardLazy = dynamic(
  () =>
    import("@/features/client-journey/components/declaration-wizard").then(
      (m) => m.DeclarationWizard,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-dvh bg-canvas px-4 py-10" aria-busy="true" aria-live="polite">
        <Skeleton className="mx-auto mb-6 h-8 max-w-md w-full rounded-[var(--radius-md)]" />
        <Skeleton className="mx-auto h-12 max-w-lg w-full rounded-[var(--radius-lg)]" />
        <Skeleton className="mx-auto mt-4 h-80 max-w-lg w-full rounded-[var(--radius-xl)]" />
        <span className="sr-only">Chargement du formulaire de déclaration…</span>
      </div>
    ),
  },
);