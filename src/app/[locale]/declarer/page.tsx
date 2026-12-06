import { Suspense } from "react";
import { DeclarationWizardLazy } from "@/features/client-journey/components/declaration-wizard-lazy";
import { Skeleton } from "@/components/ui/skeleton";

export default function DeclarerPage() {
  return (
    <Suspense
      fallback={<Skeleton className="m-4 h-40 w-full rounded-card" aria-hidden />}
    >
      <DeclarationWizardLazy />
    </Suspense>
  );
}