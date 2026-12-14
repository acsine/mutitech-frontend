"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ErrorState({
  title,
  message,
  onRetry,
  /** Chargement externe (ex. `isFetching` TanStack pendant un refetch). */
  retrying: retryingExternal,
}: {
  title: string;
  message: string;
  onRetry?: () => void | Promise<unknown>;
  retrying?: boolean;
}) {
  const [retryingInternal, setRetryingInternal] = useState(false);
  const busy = retryingInternal || Boolean(retryingExternal);

  return (
    <div className="rounded-[var(--radius-lg)] border border-error/30 bg-error-bg p-4 text-left">
      <h2 className="text-base font-semibold text-error">{title}</h2>
      <p className="mt-1 text-sm text-ink-primary">{message}</p>
      {onRetry ? (
        <Button
          className="mt-3"
          variant="secondary"
          loading={busy}
          disabled={busy}
          onClick={() => {
            void (async () => {
              setRetryingInternal(true);
              try {
                await onRetry();
              } finally {
                setRetryingInternal(false);
              }
            })();
          }}
        >
          Réessayer
        </Button>
      ) : null}
    </div>
  );
}
