import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Tuile KPI — hiérarchie lisible, icône dans un conteneur marque. */
export function DashboardStatCard({
  label,
  value,
  hint,
  icon,
  accent = "brand",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  accent?: "brand" | "trust";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-[var(--radius-xl)] border border-hairline bg-surface p-5",
        "shadow-[var(--shadow-1)] transition-shadow duration-200 hover:shadow-[var(--shadow-2)]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium leading-snug text-ink-secondary">{label}</p>
        {icon ? (
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)]",
              accent === "trust" ? "bg-trust-soft text-trust" : "bg-brand-surface text-brand-strong",
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div>
        <p className="text-3xl font-bold tabular-nums tracking-tight text-ink-primary">{value}</p>
        {hint ? <p className="mt-1.5 text-xs leading-relaxed text-muted">{hint}</p> : null}
      </div>
    </div>
  );
}