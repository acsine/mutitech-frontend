"use client";

import { cn } from "@/lib/cn";
import type { FieldSize } from "@/components/ui/field-sizes";

export type SegmentOption<T extends string> = { value: T; label: string };

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
  fieldSize = "default",
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  fieldSize?: FieldSize;
}) {
  const large = fieldSize === "lg";
  return (
    <div
      className={cn(
        "flex rounded-[var(--radius-md)] border border-hairline bg-canvas",
        large ? "p-1.5" : "p-1",
        className,
      )}
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="tab"
          aria-selected={value === opt.value}
          className={cn(
            large
              ? "min-h-[3.75rem] flex-1 rounded-[var(--radius-sm)] px-3 text-base font-semibold transition-colors duration-[var(--motion-fast)]"
              : "min-h-11 flex-1 rounded-[var(--radius-sm)] px-2 text-[13px] font-semibold transition-colors duration-[var(--motion-fast)] lg:text-sm",
            value === opt.value
              ? "bg-surface text-brand-strong shadow-[var(--shadow-1)] ring-1 ring-hairline"
              : "text-ink-secondary hover:text-ink-primary",
          )}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
