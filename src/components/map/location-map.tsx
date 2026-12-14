"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import type { MapMarker } from "@/components/map/map-types";

export const DEFAULT_LOCATION_MAP_CLASS =
  "h-56 min-h-[14rem] w-full sm:h-[min(42dvh,22rem)] lg:min-h-[18rem]";

function MapChunkSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-lg)] border border-hairline bg-canvas",
        DEFAULT_LOCATION_MAP_CLASS,
        className,
      )}
      aria-busy="true"
      aria-label="Chargement de la carte"
    >
      <Skeleton className="absolute inset-0 rounded-[inherit]" />
    </div>
  );
}

const MapCanvas = dynamic(
  () => import("@/components/map/map-canvas").then((m) => m.MapCanvas),
  {
    ssr: false,
    loading: () => <MapChunkSkeleton />,
  },
);

/** Carte partagée (déclaration client, demandes technicien). */
export function LocationMap({
  center,
  markers,
  interactive = true,
  onCenterChange,
  ariaLabel,
  className,
}: {
  center: { latitude: number; longitude: number };
  markers?: MapMarker[];
  interactive?: boolean;
  onCenterChange?: (lat: number, lng: number) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <MapCanvas
      center={center}
      markers={markers}
      interactive={interactive}
      onCenterChange={onCenterChange}
      ariaLabel={ariaLabel}
      className={cn(DEFAULT_LOCATION_MAP_CLASS, className)}
    />
  );
}