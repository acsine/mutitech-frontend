"use client";

import { useId, useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/cn";

export function StarRatingInput({
  value,
  onChange,
  label,
  disabled,
}: {
  value: number;
  onChange: (rating: number) => void;
  label: string;
  disabled?: boolean;
}) {
  const id = useId();
  const [focusIndex, setFocusIndex] = useState(1);

  return (
    <div>
      <p id={id} className="text-sm font-semibold text-ink-primary">
        {label}
      </p>
      <div
        role="radiogroup"
        aria-labelledby={id}
        className="mt-2 flex gap-1"
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            const next = Math.min(5, focusIndex + 1);
            setFocusIndex(next);
            onChange(next);
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            const next = Math.max(1, focusIndex - 1);
            setFocusIndex(next);
            onChange(next);
          }
        }}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= value;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} sur 5`}
              disabled={disabled}
              tabIndex={star === focusIndex ? 0 : -1}
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                disabled && "opacity-60",
              )}
              onFocus={() => setFocusIndex(star)}
              onClick={() => onChange(star)}
            >
              <Star
                className={cn(
                  "size-7",
                  filled ? "fill-brand text-brand-strong" : "text-muted",
                )}
                aria-hidden
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
