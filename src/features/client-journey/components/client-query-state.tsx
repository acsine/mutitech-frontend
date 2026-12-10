"use client";

import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";

export function ClientQueryState({
  isLoading,
  isFetching,
  isError,
  isEmpty,
  errorMessage,
  emptyTitle,
  emptyDescription,
  onRetry,
  children,
}: {
  isLoading: boolean;
  isFetching?: boolean;
  isError: boolean;
  isEmpty?: boolean;
  errorMessage?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void | Promise<unknown>;
  children: ReactNode;
}) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true">
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-24 w-full rounded-card" />
      </div>
    );
  }
  if (isError) {
    return (
      <ErrorState
        title="Erreur"
        message={errorMessage ?? "Impossible de charger les données."}
        onRetry={onRetry}
        retrying={Boolean(isFetching)}
      />
    );
  }
  if (isEmpty) {
    return (
      <EmptyState
        title={emptyTitle ?? "Rien à afficher"}
        description={emptyDescription ?? ""}
      />
    );
  }
  return children;
}
