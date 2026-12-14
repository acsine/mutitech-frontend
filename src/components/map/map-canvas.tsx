"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/skeleton";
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
import { DEFAULT_MAP_ZOOM } from "@/components/map/map-tiles";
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

/** Leaflet calcule mal la taille si le conteneur vient d’apparaître (wizard, onglet). */
function MapInvalidateSize() {
  const map = useMap();
  useEffect(() => {
    const run = () => map.invalidateSize({ animate: false });
    run();
    const id = window.setTimeout(run, 120);
    const onResize = () => run();
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("resize", onResize);
    };
  }, [map]);
  return null;
}

/** Carte Leaflet avec choix plan / satellite (préférence utilisateur). */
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
  const [mapReady, setMapReady] = useState(false);
  const safeCenter = isValidCenter(center) ? center : FALLBACK_CENTER;
  const position: [number, number] = [safeCenter.latitude, safeCenter.longitude];
  return (
    <div
      className={cn(
        "multitech-leaflet-map relative z-0 w-full overflow-hidden rounded-[var(--radius-lg)] border border-hairline",
        "h-56 min-h-[14rem] sm:h-[min(42dvh,22rem)]",
        className,
      )}
      role="region"
      aria-label={ariaLabel}
      aria-busy={mapReady ? undefined : true}
    >
      {!mapReady ? (
        <Skeleton
          className="absolute inset-0 z-[500] rounded-[inherit]"
          aria-hidden
        />
      ) : null}
      <MapContainer
        center={position}
        zoom={DEFAULT_MAP_ZOOM}
        scrollWheelZoom={canInteract}
        dragging={canInteract}
        attributionControl={false}
        className="absolute inset-0 [&_.leaflet-container]:!size-full [&_.leaflet-container]:rounded-[inherit]"
        whenReady={() => {
          setMapReady(true);
        }}
      >
        <MapInvalidateSize />
        <MapBasemapLayers basemap={basemap} />
        {/* prefix=false : pas de logo Leaflet ; attributions des fournisseurs de tuiles. */}
        <AttributionControl prefix={false} position="bottomright" />
        <MapClickPlacePin enabled={canInteract} onCenterChange={onCenterChange} />
        <ExternalCenterSync center={safeCenter} enabled={canInteract} />
        <Marker position={position} icon={pinIcon} interactive={false} />
        {markers.map((m) => (
          <Marker
            key={m.id}
            position={[m.latitude, m.longitude]}
            icon={pinIcon}
          />
        ))}
        <div className="leaflet-top leaflet-right z-[400] mt-2 mr-2">
          <MapBasemapControl value={basemap} onChange={setBasemap} />
        </div>
      </MapContainer>
    </div>
  );
}