"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { MapMarker } from "@/components/map/map-types";

const MapCanvas = dynamic(
  () => import("@/components/map/map-canvas").then((m) => m.MapCanvas),
  {
    ssr: false,
    loading: () => <Skeleton className="h-56 w-full rounded-card" aria-hidden />,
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
      className={className}
    />
  );
}
