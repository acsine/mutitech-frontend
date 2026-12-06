"use client";

import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import {
  type FieldSize,
  fieldControlClass,
  fieldErrorClass,
  fieldLabelClass,
  fieldWrapperClass,
} from "@/components/ui/field-sizes";

export function Select({
  label,
  error,
  children,
  className,
  fieldSize = "default",
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  fieldSize?: FieldSize;
}) {
  const id = props.id ?? props.name;
  return (
    <div className={fieldWrapperClass(fieldSize)}>
      <label htmlFor={id} className={fieldLabelClass(fieldSize)}>
        {label}
      </label>
      <select
        id={id}
        className={cn(
          "w-full rounded-[var(--radius-md)] border border-hairline bg-surface",
          fieldControlClass(fieldSize),
          error && "border-error",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error ? <p className={fieldErrorClass(fieldSize)}>{error}</p> : null}
    </div>
  );
}
