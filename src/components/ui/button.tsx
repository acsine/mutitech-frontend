"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] font-semibold transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-strong text-white shadow-[var(--shadow-btn)] hover:opacity-95",
        secondary:
          "border border-hairline bg-surface text-ink-primary hover:bg-brand-surface",
        ghost: "text-trust hover:bg-trust-soft",
        danger: "bg-error text-white hover:opacity-95",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
      size: {
        default: "min-h-11 px-4 text-[15px]",
        md: "min-h-12 px-5 text-base",
        lg: "min-h-[3.75rem] px-6 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      fullWidth: false,
      size: "default",
    },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
  };

/** Bouton principal du design system MULTI-TECH. */
export function Button({
  className,
  variant,
  fullWidth,
  size,
  loading,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(buttonVariants({ variant, fullWidth, size }), className)}
      disabled={disabled ?? loading}
      aria-busy={loading ?? undefined}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}
