"use client";

import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import {
  type FieldSize,
  fieldControlClass,
  fieldErrorClass,
  fieldHintClass,
  fieldLabelClass,
  fieldWrapperClass,
} from "@/components/ui/field-sizes";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: string;
  fieldSize?: FieldSize;
};

/** Zone multiligne avec label, aide et accessibilité. */
export function Textarea({
  label,
  error,
  hint,
  id,
  className,
  fieldSize = "default",
  ...props
}: TextareaProps) {
  const fieldId = id ?? props.name;
  const errorId = error && fieldId ? `${fieldId}-error` : undefined;
  const hintId = !error && hint && fieldId ? `${fieldId}-hint` : undefined;
  return (
    <div className={fieldWrapperClass(fieldSize)}>
      <label htmlFor={fieldId} className={fieldLabelClass(fieldSize)}>
        {label}
      </label>
      <textarea
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId ?? hintId}
        className={cn(
          "min-h-[120px] min-w-0 max-w-full w-full resize-y rounded-[var(--radius-md)] border border-hairline bg-surface placeholder:text-placeholder focus:border-brand focus:ring-2 focus:ring-brand-tint",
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
        <p id={hintId} className={fieldHintClass(fieldSize)}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}