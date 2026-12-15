"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * En-tête mobile : zone gauche (marque / contexte) + actions droite.
 */
export function MobileTopUtilityBar({
  leading,
  trailing,
  children,
  className,
}: {
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Rétrocompat : équivalent à `trailing` seul. */
  children?: ReactNode;
  className?: string;
}) {
  const actions = trailing ?? children;

  return (
    <div
      className={cn(
        "sticky top-0 z-40 border-b border-hairline bg-background/95 backdrop-blur-md lg:hidden",
        "pt-[max(0.375rem,env(safe-area-inset-top))]",
        className,
      )}
    >
      <div className="app-page-inset flex h-12 flex-nowrap items-center justify-between gap-2 py-1 sm:h-14 sm:gap-3 sm:py-2">
        {leading ? (
          <div className="flex min-w-0 flex-1 items-center overflow-hidden">{leading}</div>
        ) : null}
        {actions ? (
          <div
            className={cn(
              "flex shrink-0 flex-nowrap items-center gap-1.5 sm:gap-2",
              !leading && "ml-auto",
            )}
          >
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  );
}