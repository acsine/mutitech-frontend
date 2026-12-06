"use client";

import { cn } from "@/lib/cn";

/**
 * Barre d’onglets pour assistants multi-étapes : navigation vers les étapes déjà atteintes uniquement.
 */
export function WizardTabs({
  labels,
  currentIndex,
  onSelect,
  ariaLabel,
  idPrefix = "wizard-step",
}: {
  labels: string[];
  currentIndex: number;
  onSelect: (index: number) => void;
  ariaLabel: string;
  idPrefix?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex gap-1.5 overflow-x-auto rounded-[var(--radius-lg)] border border-hairline bg-surface p-1.5 shadow-[var(--shadow-1)] [-ms-overflow-style:none] [scrollbar-width:none] lg:gap-2 lg:p-2 [&::-webkit-scrollbar]:hidden"
    >
      {labels.map((label, index) => {
        const selected = index === currentIndex;
        const reachable = index <= currentIndex;
        const completed = index < currentIndex;
        const tabId = `${idPrefix}-tab-${index}`;
        const panelId = `${idPrefix}-panel-${index}`;
        return (
          <button
            key={tabId}
            type="button"
            id={tabId}
            role="tab"
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            disabled={!reachable}
            className={cn(
              "flex min-h-11 min-w-[4.5rem] flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] px-3 text-center transition-[background-color,box-shadow,color] duration-[var(--motion-fast)] sm:min-w-0 sm:px-4",
              selected &&
                "bg-brand-surface text-brand-strong shadow-[var(--shadow-1)] ring-1 ring-brand-strong/20",
              !selected &&
                completed &&
                "bg-canvas text-ink-secondary hover:bg-brand-surface/50",
              !selected &&
                reachable &&
                !completed &&
                "text-ink-secondary hover:bg-canvas",
              !reachable && "cursor-not-allowed text-muted opacity-50",
            )}
            onClick={() => {
              if (reachable) onSelect(index);
            }}
          >
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                selected && "bg-brand-strong text-white",
                !selected && completed && "bg-success text-white",
                !selected && !completed && reachable && "border border-hairline bg-surface text-muted",
                !reachable && "border border-hairline bg-canvas text-muted",
              )}
              aria-hidden
            >
              {index + 1}
            </span>
            <span className="hidden text-sm font-semibold sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}