import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Conteneur formulaire auth : carte sur mobile, fond page nu sur grand écran.
 */
export function AuthFormFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-full rounded-[var(--radius-xl)] border border-hairline bg-surface p-6 shadow-[var(--shadow-1)]",
        "lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none",
        className,
      )}
    >
      {children}
    </div>
  );
}