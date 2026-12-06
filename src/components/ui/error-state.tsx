"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ErrorState({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry?: () => void | Promise<void>;
}) {
  const [retrying, setRetrying] = useState(false);

  return (
    <div className="rounded-[var(--radius-lg)] border border-error/30 bg-error-bg p-4 text-left">
      <h2 className="text-base font-semibold text-error">{title}</h2>
      <p className="mt-1 text-sm text-ink-primary">{message}</p>
      {onRetry ? (
        <Button
          className="mt-3"
          variant="secondary"
          loading={retrying}
          onClick={() => {
            setRetrying(true);
            void Promise.resolve(onRetry()).finally(() => setRetrying(false));
          }}
        >
          Réessayer
        </Button>
      ) : null}
    </div>
  );
}
