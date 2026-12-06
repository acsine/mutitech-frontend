import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** En-tête 3 zones : retour | titre (non tronqué) | action. */
export function Header({
  back,
  title,
  subtitle,
  action,
  className,
}: {
  back?: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "grid w-full grid-cols-[auto,1fr,auto] items-center gap-3 border-b border-hairline bg-surface px-4 py-3",
        className,
      )}
    >
      <div className="flex min-w-[44px] justify-start">{back}</div>
      <div className="min-w-0 text-center sm:text-left">
        <h1 className="text-base font-bold text-ink-primary wrap-break-word">
          {title}
        </h1>
        {subtitle ? <p className="text-[12px] text-muted">{subtitle}</p> : null}
      </div>
      <div className="flex min-w-[44px] justify-end">{action}</div>
    </header>
  );
}
