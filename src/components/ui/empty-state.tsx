"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void | Promise<void>;
}) {
  const [acting, setActing] = useState(false);

  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      <h2 className="text-lg font-semibold text-ink-primary">{title}</h2>
      <p className="max-w-sm text-sm text-muted">{description}</p>
      {actionLabel && onAction ? (
        <Button
          loading={acting}
          disabled={acting}
          onClick={() => {
            setActing(true);
            void Promise.resolve(onAction()).finally(() => setActing(false));
          }}
        >
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}