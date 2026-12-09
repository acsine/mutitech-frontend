"use client";

import { cn } from "@/lib/cn";
import { LocationMap } from "@/components/map/location-map";
import type { NearbyRequest } from "@/features/technician-workspace/api/parse";
import type { MapMarker } from "@/components/map/map-types";

export type { MapMarker };

export function MapPanel({
  center,
  markers,
  interactive = true,
  onCenterChange,
  className,
}: {
  center: { latitude: number; longitude: number };
  markers?: MapMarker[];
  interactive?: boolean;
  onCenterChange?: (lat: number, lng: number) => void;
  className?: string;
}) {
  const mapClassName =
    className ?? "h-56 min-h-[17.5rem] sm:h-[min(50dvh,22rem)] lg:min-h-[28rem] lg:h-full";

  return (
    <LocationMap
      center={center}
      markers={markers}
      interactive={interactive}
      onCenterChange={onCenterChange}
      ariaLabel="Carte des demandes"
      className={cn("w-full", mapClassName)}
    />
  );
}

export function markersFromNearby(items: NearbyRequest[]): MapMarker[] {
  return items.map((item) => ({
    id: item.request_id,
    latitude: item.location.latitude,
    longitude: item.location.longitude,
    obfuscated: item.location.obfuscated !== false,
    label: item.urgency,
  }));
}
