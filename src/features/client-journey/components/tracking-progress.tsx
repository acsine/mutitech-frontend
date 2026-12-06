"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

const FLOW_STATUSES = ["open", "matching", "quote_sent"] as const;

function stepIndex(status: string): number {
  const index = FLOW_STATUSES.indexOf(status as (typeof FLOW_STATUSES)[number]);
  if (index >= 0) return index;
  if (status === "cancelled" || status === "expired") return -1;
  return 0;
}

/**
 * Fil d’avancement invité — ligne horizontale légère (mobile d’abord).
 */
export function TrackingProgress({ status }: { status: string }) {
  const t = useTranslations("ClientJourney.tracking");
  const terminal = status === "cancelled" || status === "expired";
  const current = stepIndex(status);

  return (
    <div className="rounded-[var(--radius-lg)] bg-canvas px-2 py-4 lg:px-10 lg:py-5">
      <ol
        className="relative flex items-start justify-between gap-2 lg:gap-4"
        aria-label={t("progressAria")}
      >
        <span
          className="pointer-events-none absolute inset-x-8 top-[1.125rem] h-0.5 bg-hairline lg:inset-x-14"
          aria-hidden
        />
        {!terminal && current > 0 ? (
          <span
            className="pointer-events-none absolute top-[1.125rem] left-8 h-0.5 bg-success transition-all lg:left-14"
            style={{
              width: `${(current / (FLOW_STATUSES.length - 1)) * 100}%`,
              maxWidth: "calc(100% - 4rem)",
            }}
            aria-hidden
          />
        ) : null}

        {FLOW_STATUSES.map((key, index) => {
          const done = !terminal && index < current;
          const active = !terminal && index === current;
          const upcoming = !terminal && index > current;

          return (
            <li
              key={key}
              className="relative z-[1] flex min-w-0 flex-1 flex-col items-center gap-2 px-0.5 lg:gap-2.5"
            >
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-full text-xs font-bold ring-2 ring-canvas lg:size-10",
                  active && "bg-brand-strong text-white ring-brand-surface",
                  done && "bg-success text-white ring-canvas",
                  upcoming && "border border-hairline bg-surface text-muted",
                  terminal && "border border-hairline bg-surface text-muted",
                )}
                aria-hidden
              >
                {done ? <Check className="size-4" strokeWidth={2.5} /> : index + 1}
              </span>
              <span
                className={cn(
                  "max-w-[5.5rem] text-center text-[11px] font-semibold leading-tight sm:max-w-none sm:text-xs lg:text-sm",
                  active && "text-brand-strong",
                  done && "text-success",
                  (upcoming || terminal) && "text-muted",
                )}
              >
                {t(`steps.${key}`)}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}