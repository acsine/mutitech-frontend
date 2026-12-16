"use client";

import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import {
  type FieldSize,
  fieldControlClass,
  fieldErrorClass,
  fieldHintClass,
  fieldLabelClass,
  fieldWrapperClass,
} from "@/components/ui/field-sizes";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
  fieldSize?: FieldSize;
};

/** Champ texte avec label, erreur et accessibilité. */
export function Input({
  label,
  error,
  hint,
  id,
  className,
  fieldSize = "default",
  ...props
}: InputProps) {
  const fieldId = id ?? props.name;
  const errorId = error && fieldId ? `${fieldId}-error` : undefined;
  return (
    <div className={fieldWrapperClass(fieldSize)}>
      <label htmlFor={fieldId} className={fieldLabelClass(fieldSize)}>
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={cn(
          "min-w-0 max-w-full w-full rounded-[var(--radius-md)] border border-hairline bg-surface placeholder:text-placeholder focus:border-brand focus:ring-2 focus:ring-brand-tint",
          fieldControlClass(fieldSize),
          error && "border-error ring-2 ring-error-bg",
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={errorId} className={fieldErrorClass(fieldSize)} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className={fieldHintClass(fieldSize)}>{hint}</p>
      ) : null}
    </div>
  );
}
