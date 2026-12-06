import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type TagTone = "brand" | "trust" | "success" | "warning" | "error" | "neutral";

const tones: Record<TagTone, string> = {
  brand: "bg-brand-surface text-brand-strong",
  trust: "bg-trust-soft text-trust",
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  error: "bg-error-bg text-error",
  neutral: "bg-canvas text-muted border border-hairline",
};

export function Tag({
  tone = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: TagTone }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center rounded-full px-2.5 text-[12px] font-semibold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
