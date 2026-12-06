"use client";

import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Textarea({
  label,
  error,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
}) {
  const id = props.id ?? props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold">
        {label}
      </label>
      <textarea
        id={id}
        className={cn(
          "min-h-[120px] w-full rounded-[var(--radius-md)] border border-hairline bg-surface px-3.5 py-3 text-[15px]",
          error && "border-error",
          className,
        )}
        {...props}
      />
      {error ? <p className="text-[12px] text-error">{error}</p> : null}
    </div>
  );
}
