"use client";

import { cn } from "@/lib/cn";

/** Interrupteur accessible pour préférences booléennes. */
export function Switch({
  checked,
  onCheckedChange,
  disabled,
  id,
  label,
}: {
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
  disabled?: boolean;
  id: string;
  label: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-hairline transition-colors",
        checked ? "bg-brand-strong" : "bg-canvas",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <span
        className={cn(
          "inline-block size-5 translate-x-1 rounded-full bg-surface shadow-[var(--shadow-1)] transition-transform",
          checked && "translate-x-6",
        )}
      />
    </button>
  );
}
