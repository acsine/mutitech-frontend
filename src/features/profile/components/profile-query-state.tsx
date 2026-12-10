"use client";

import type { ReactNode } from "react";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";

/** États chargement / erreur réutilisables pour les écrans profil. */
export function ProfileQueryState({
  isLoading,
  isFetching,
  isError,
  errorMessage,
  onRetry,
  children,
}: {
  isLoading: boolean;
  isFetching?: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void | Promise<unknown>;
  children: ReactNode;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-52 w-full" />
      </div>
    );
  }
  if (isError) {
    return (
      <ErrorState
        title="Erreur"
        message={errorMessage ?? "Impossible de charger votre profil."}
        onRetry={onRetry}
        retrying={Boolean(isFetching)}
      />
    );
  }
  return children;
}
