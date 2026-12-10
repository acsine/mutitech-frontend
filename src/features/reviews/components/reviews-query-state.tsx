"use client";

import type { ReactNode } from "react";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";

export function ReviewsQueryState({
  isLoading,
  isFetching,
  isError,
  onRetry,
  children,
  errorMessage,
}: {
  isLoading: boolean;
  isFetching?: boolean;
  isError: boolean;
  onRetry: () => void | Promise<unknown>;
  children: ReactNode;
  errorMessage?: string;
}) {
  if (isLoading) {
    return (
      <div className="mt-4 space-y-3" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }
  if (isError) {
    return (
      <ErrorState
        title="Erreur"
        message={errorMessage ?? "Impossible de charger les avis."}
        onRetry={onRetry}
        retrying={Boolean(isFetching)}
      />
    );
  }
  return children;
}
