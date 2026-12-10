"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";

export function ChatQueryState({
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
  const reduceMotion = useReducedMotion();
  if (isLoading) {
    return (
      <div className="mt-4 space-y-3" aria-busy="true" aria-live="polite">
        {reduceMotion !== false ? (
          <>
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-3/4" />
          </>
        ) : (
          <Skeleton className="h-16 w-full animate-pulse" />
        )}
      </div>
    );
  }
  if (isError) {
    return (
      <ErrorState
        title="Erreur"
        message={errorMessage ?? "Impossible de charger la conversation."}
        onRetry={onRetry}
        retrying={Boolean(isFetching)}
      />
    );
  }
  return children;
}
