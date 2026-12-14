"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export function BottomSheet({
  open,
  title,
  children,
  footer,
  onClose,
  size = "default",
  closeLabel = "Fermer",
  dismissible = true,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  /** Actions fixées en bas du panneau (ex. boutons primaires). */
  footer?: ReactNode;
  onClose: () => void;
  /** `wide` : fiche détail sur bureau (max ~48rem). */
  size?: "default" | "wide";
  closeLabel?: string;
  /** false : pas de fermeture par backdrop / Échap / bouton X (attente bloquante). */
  dismissible?: boolean;
}) {
  useEffect(() => {
    if (!open || !dismissible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dismissible, open, onClose]);

  if (!open) return null;

  const maxWidth = size === "wide" ? "sm:max-w-2xl lg:max-w-3xl" : "sm:max-w-md";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4">
      {dismissible ? (
        <button
          type="button"
          className="absolute inset-0 cursor-default"
          aria-label={closeLabel}
          onClick={onClose}
        />
      ) : (
        <div className="absolute inset-0 cursor-default" aria-hidden />
      )}
      <section
        className={cn(
          "relative z-10 flex w-full max-h-[min(92dvh,42rem)] flex-col",
          "rounded-t-[var(--radius-xl)] border border-hairline bg-surface shadow-[var(--shadow-1)]",
          "sm:max-h-[min(88dvh,40rem)] sm:rounded-[var(--radius-xl)]",
          maxWidth,
        )}
        aria-labelledby="sheet-title"
        role="dialog"
        aria-modal="true"
      >
        <header className="flex shrink-0 items-start gap-3 border-b border-hairline px-4 py-4 sm:px-6">
          <h2 id="sheet-title" className="flex-1 text-lg font-bold leading-snug text-ink-primary sm:text-xl">
            {title}
          </h2>
          {dismissible ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-muted transition-colors hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-trust"
              aria-label={closeLabel}
            >
              <X className="size-5" aria-hidden />
            </button>
          ) : null}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 scrollbar-subtle">{children}</div>
        {footer ? (
          <footer className="shrink-0 border-t border-hairline bg-surface px-4 py-4 sm:px-6">{footer}</footer>
        ) : null}
      </section>
    </div>
  );
}