"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <ErrorState
        title="Une erreur est survenue"
        message="Cette page n'a pas pu être chargée."
        onRetry={reset}
      />
    </div>
  );
}
