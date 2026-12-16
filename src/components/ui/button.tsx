"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import {
  forwardRef,
  useCallback,
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
} from "react";
import { cn } from "@/lib/cn";
import { useHoldLoadingUntilNavigation } from "@/lib/navigation/use-hold-loading-until-navigation";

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

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    value != null &&
    typeof value === "object" &&
    "then" in value &&
    typeof (value as PromiseLike<unknown>).then === "function"
  );
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    /** Forcer l’affichage du loader (ex. mutation TanStack). */
    loading?: boolean;
  };

/** Bouton principal du design system MULTI-TECH. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant,
    fullWidth,
    size,
    loading: loadingProp,
    disabled,
    children,
    onClick,
    type = "button",
    ...props
  },
  ref,
) {
  const [internalLoading, setInternalLoading] = useState(false);
  const busy = useHoldLoadingUntilNavigation(Boolean(loadingProp) || internalLoading);

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      if (busy || disabled) return;
      const outcome = onClick?.(event);
      if (isPromiseLike(outcome)) {
        setInternalLoading(true);
        void Promise.resolve(outcome).finally(() => {
          setInternalLoading(false);
        });
      }
    },
    [busy, disabled, onClick],
  );

  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, fullWidth, size }), className)}
      disabled={Boolean(disabled) || busy}
      aria-busy={busy ? true : undefined}
      onClick={handleClick}
      {...props}
    >
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
});
