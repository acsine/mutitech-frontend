"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import { cn } from "@/lib/cn";
import {
  AttributionControl,
  MapContainer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { MapBasemapControl } from "@/components/map/map-basemap-control";
import { MapBasemapLayers } from "@/components/map/map-basemap-layers";
import { useMapBasemap } from "@/components/map/use-map-basemap";
import type { MapMarker } from "@/components/map/map-types";
import "leaflet/dist/leaflet.css";

function isValidCenter(center: { latitude: number; longitude: number }): boolean {
  return (
    Number.isFinite(center.latitude) &&
    Number.isFinite(center.longitude) &&
    center.latitude >= -90 &&
    center.latitude <= 90 &&
    center.longitude >= -180 &&
    center.longitude <= 180
  );
}

const FALLBACK_CENTER = { latitude: 4.0511, longitude: 9.7679 } as const;

const pinIcon = L.divIcon({
  className: "multitech-map-marker",
  html: `<span class="block size-4 rounded-full border-2 border-white bg-brand-strong shadow-elevation-1" aria-hidden="true"></span>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function ExternalCenterSync({
  center,
  enabled,
}: {
  center: { latitude: number; longitude: number };
  enabled: boolean;
}) {
  const map = useMap();
  const lastExternal = useRef(center);

  useEffect(() => {
    if (!enabled) return;
    lastExternal.current = center;
    const current = map.getCenter();
    const movedExternally =
      Math.abs(current.lat - center.latitude) > 0.00002 ||
      Math.abs(current.lng - center.longitude) > 0.00002;
    if (movedExternally) {
      map.setView([center.latitude, center.longitude], map.getZoom(), { animate: true });
    }
  }, [center.latitude, center.longitude, enabled, map]);

  return null;
}

function MapClickPlacePin({
  enabled,
  onCenterChange,
}: {
  enabled: boolean;
  onCenterChange?: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      if (!enabled || !onCenterChange) return;
      onCenterChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

/**
 * Carte Leaflet — fond satellite par défaut (relief, bâtiments, végétation).
 */
export function MapCanvas({
  center,
  markers = [],
  interactive,
  onCenterChange,
  ariaLabel = "Carte",
  className,
}: {
  center: { latitude: number; longitude: number };
  markers?: MapMarker[];
  interactive?: boolean;
  onCenterChange?: (lat: number, lng: number) => void;
  ariaLabel?: string;
  className?: string;
}) {
  const canInteract = interactive !== false;
  const [basemap, setBasemap] = useMapBasemap();
  const safeCenter = isValidCenter(center) ? center : FALLBACK_CENTER;
  const position: [number, number] = [safeCenter.latitude, safeCenter.longitude];
  const mapZoom = basemap === "satellite" ? 16 : 14;

  return (
    <div
      className={cn(
        "multitech-leaflet-map relative z-0 h-full min-h-52 w-full overflow-hidden rounded-[var(--radius-lg)] border border-hairline",
        className,
      )}
      role="region"
      aria-label={ariaLabel}
    >
      <MapContainer
        center={position}
        zoom={mapZoom}
        scrollWheelZoom={canInteract}
        dragging={canInteract}
        attributionControl={false}
        className="size-full [&_.leaflet-container]:size-full [&_.leaflet-container]:rounded-[inherit]"
      >
        <MapBasemapLayers basemap={basemap} />
        {/* prefix=false : pas de logo Leaflet ; attributions des fournisseurs de tuiles. */}
        <AttributionControl prefix={false} position="bottomright" />
        <div className="leaflet-top leaflet-left mt-2 ml-2 !pointer-events-none">
          <MapBasemapControl value={basemap} onChange={setBasemap} />
        </div>
        <Marker
          position={position}
          icon={pinIcon}
          draggable={canInteract && Boolean(onCenterChange)}
          eventHandlers={
            onCenterChange
              ? {
                  dragend: (event) => {
                    const point = event.target.getLatLng();
                    onCenterChange(point.lat, point.lng);
                  },
                }
              : undefined
          }
        />
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            position={[marker.latitude, marker.longitude]}
            icon={
              marker.obfuscated
                ? L.divIcon({
                    className: "",
                    html: '<span class="block size-3 rounded-full bg-warning"></span>',
                    iconSize: [12, 12],
                    iconAnchor: [6, 6],
                  })
                : pinIcon
            }
          />
        ))}
        {canInteract && onCenterChange ? (
          <>
            <MapClickPlacePin enabled={canInteract} onCenterChange={onCenterChange} />
            <ExternalCenterSync center={safeCenter} enabled={canInteract} />
          </>
        ) : null}
      </MapContainer>
    </div>
  );
}