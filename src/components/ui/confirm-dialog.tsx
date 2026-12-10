"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Annuler",
  onConfirm,
  onCancel,
  confirmLoading,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** Force l’état chargement (ex. mutation TanStack en cours). */
  confirmLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void | Promise<void>;
}) {
  const [confirming, setConfirming] = useState(false);
  const busy = confirming || confirmLoading === true;

  useEffect(() => {
    if (!open) setConfirming(false);
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div
        role="alertdialog"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        className="w-full max-w-md rounded-[var(--radius-xl)] border border-hairline bg-surface p-6 shadow-[var(--shadow-1)]"
      >
        <h2 id="confirm-title" className="text-lg font-bold">
          {title}
        </h2>
        <p id="confirm-desc" className="mt-2 text-sm text-muted">
          {description}
        </p>
        <div className="mt-4 flex gap-2">
          <Button
            variant="secondary"
            className="flex-1"
            disabled={busy}
            onClick={() => void Promise.resolve(onCancel())}
          >
            {cancelLabel}
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            loading={busy}
            disabled={busy}
            onClick={() => {
              setConfirming(true);
              void (async () => {
                try {
                  await onConfirm();
                } finally {
                  setConfirming(false);
                }
              })();
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
