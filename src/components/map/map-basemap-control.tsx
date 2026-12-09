"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import type { MapBasemapId } from "@/components/map/map-tiles";

const BASEMAP_OPTIONS: MapBasemapId[] = ["satellite", "topo", "street"];

/** Commutateur plan / relief / satellite (coin carte, >= 44 px tactile). */
export function MapBasemapControl({
  value,
  onChange,
  className,
}: {
  value: MapBasemapId;
  onChange: (id: MapBasemapId) => void;
  className?: string;
}) {
  const t = useTranslations("Map");

  return (
    <div
      className={cn(
        "pointer-events-auto flex max-w-[calc(100%-1rem)] flex-wrap gap-1 rounded-[var(--radius-md)] border border-hairline bg-surface/95 p-1 shadow-[var(--shadow-1)] backdrop-blur-sm",
        className,
      )}
      role="group"
      aria-label={t("basemapGroupAria")}
    >
      {BASEMAP_OPTIONS.map((id) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            className={cn(
              "min-h-11 shrink-0 rounded-[var(--radius-sm)] px-2.5 text-xs font-semibold transition-colors sm:px-3 sm:text-[0.8125rem]",
              active
                ? "bg-brand-strong text-white"
                : "text-ink-secondary hover:bg-brand-surface hover:text-ink-primary",
            )}
            aria-pressed={active}
            onClick={() => onChange(id)}
          >
            {t(`basemap.${id}`)}
          </button>
        );
      })}
    </div>
  );
}