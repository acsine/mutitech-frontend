"use client";

import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/cn";

type BlockingOverlayProps = {
  open: boolean;
  label: string;
  description?: string;
  className?: string;
};

/**
 * Bloque les interactions de la page pendant une opération sensible (ex. envoi de demande).
 */
export function BlockingOverlay({
  open,
  label,
  description,
  className,
}: BlockingOverlayProps) {
  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-canvas/85 px-6 backdrop-blur-sm",
        className,
      )}
      role="status"
      aria-live="assertive"
      aria-busy="true"
    >
      <Loader2 className="size-10 animate-spin text-brand-strong" aria-hidden />
      <p className="mt-4 text-center text-base font-semibold text-ink-primary">{label}</p>
      {description ? (
        <p className="mt-1.5 max-w-sm text-center text-sm text-muted">{description}</p>
      ) : null}
      <span className="sr-only">{label}</span>
    </div>
  );
}