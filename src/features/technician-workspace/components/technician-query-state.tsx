"use client";

import type { ReactNode } from "react";
import { ErrorState } from "@/components/ui/error-state";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

export function TechnicianQueryState({
  isLoading,
  isFetching,
  isError,
  errorMessage,
  isEmpty,
  emptyTitle,
  emptyDescription,
  emptyAction,
  onRetry,
  children,
}: {
  isLoading: boolean;
  isFetching?: boolean;
  isError: boolean;
  errorMessage?: string;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  onRetry?: () => void | Promise<unknown>;
  children: ReactNode;
}) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true">
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-24 w-full rounded-card" />
      </div>
    );
  }
  if (isError) {
    return (
      <ErrorState
        title="Une erreur est survenue"
        message={errorMessage ?? "Chargement impossible."}
        onRetry={onRetry}
        retrying={Boolean(isFetching)}
      />
    );
  }
  if (isEmpty) {
    return (
      <div className="flex flex-col items-center gap-3">
        <EmptyState
          title={emptyTitle ?? "Aucun élément"}
          description={emptyDescription ?? ""}
        />
        {emptyAction}
      </div>
    );
  }
  return children;
}
