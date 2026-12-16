import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "min-w-0 w-full rounded-[var(--radius-xl)] border border-hairline bg-surface p-6 shadow-[var(--shadow-1)]",
        className,
      )}
      {...props}
    />
  );
}
