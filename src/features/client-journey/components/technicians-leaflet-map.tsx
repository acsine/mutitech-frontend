"use client";

import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, Tooltip, useMap } from "react-leaflet";
import { MapBasemapControl } from "@/components/map/map-basemap-control";
import { MapBasemapLayers } from "@/components/map/map-basemap-layers";
import { useMapBasemap } from "@/components/map/use-map-basemap";
import type { PublicTechnicianCard } from "@/features/client-journey/api/parse";
import { Link } from "@/navigation";
import { cn } from "@/lib/cn";
import "leaflet/dist/leaflet.css";

type TechnicianMapItem = PublicTechnicianCard & {
  latitude: number;
  longitude: number;
};

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Épingle technicien — tête avec initiale, pastille distance sous la pointe. */
function technicianIcon(
  tech: TechnicianMapItem,
  options?: { showDistance?: boolean },
): L.DivIcon {
  const showDistance = options?.showDistance !== false;
  const initial = escapeHtml((tech.display_name || "?").slice(0, 1).toUpperCase());
  const distanceLabel =
    showDistance && tech.distance_km != null
      ? escapeHtml(`${tech.distance_km.toFixed(1)} km`)
      : "";
  const distanceHtml = distanceLabel
    ? `<span class="multitech-map-marker__chip">${distanceLabel}</span>`
    : "";

  return L.divIcon({
    className: "multitech-map-marker multitech-map-marker--technician",
    html: `<div class="multitech-map-marker__wrap" aria-hidden="true">
      <span class="multitech-map-marker__pin-body">
        <span class="multitech-map-marker__avatar">${initial}</span>
      </span>
      <span class="multitech-map-marker__pin-point"></span>
      ${distanceHtml}
    </div>`,
    iconSize: [44, distanceLabel ? 62 : 48],
    iconAnchor: [22, distanceLabel ? 48 : 42],
    popupAnchor: [0, distanceLabel ? -46 : -40],
  });
}

/** Repère position — point bleu avec halo (style géolocalisation courant). */
function userIcon(): L.DivIcon {
  return L.divIcon({
    className: "multitech-map-marker multitech-map-marker--user",
    html: `<span class="multitech-map-marker__user" aria-hidden="true">
      <span class="multitech-map-marker__user-halo"></span>
      <span class="multitech-map-marker__user-dot"></span>
    </span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
}

function MapViewport({
  user,
  technicians,
}: {
  user: { lat: number; lng: number };
  technicians: TechnicianMapItem[];
}) {
  const map = useMap();
  useEffect(() => {
    try {
      const bounds = L.latLngBounds([[user.lat, user.lng]]);
      for (const tech of technicians) {
        if (
          Number.isFinite(tech.latitude) &&
          Number.isFinite(tech.longitude)
        ) {
          bounds.extend([tech.latitude, tech.longitude]);
        }
      }
      if (technicians.length > 0 && bounds.isValid()) {
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });
      } else {
        map.setView([user.lat, user.lng], 13);
      }
    } catch {
      map.setView([user.lat, user.lng], 13);
    }
  }, [map, technicians, user.lat, user.lng]);
  return null;
}

function TechnicianMapHoverCard({
  tech,
  labels,
}: {
  tech: TechnicianMapItem;
  labels: {
    viewProfile: string;
    distanceKm: (km: number) => string;
    verified: string;
    rating: (value: number) => string;
  };
}) {
  return (
    <div className="min-w-[11rem] max-w-[16rem] space-y-1.5 text-left text-[0.8125rem] leading-snug">
      <p className="font-bold text-ink-primary">{tech.display_name}</p>
      {tech.bio ? (
        <p className="line-clamp-2 text-muted">{tech.bio}</p>
      ) : null}
      <p className="text-trust">{labels.verified}</p>
      <p className="text-muted">
        {labels.rating(Number(tech.average_rating ?? 0))}
        {tech.distance_km != null
          ? ` · ${labels.distanceKm(tech.distance_km)}`
          : null}
      </p>
      <Link
        href={`/techniciens/${tech.user_id}`}
        className="inline-block font-semibold text-brand-strong underline-offset-2 hover:underline"
      >
        {labels.viewProfile}
      </Link>
    </div>
  );
}

/**
 * Carte : position utilisateur + techniciens à proximité (distance sur le marqueur).
 */
export function TechniciansLeafletMap({
  userPosition,
  technicians,
  labels,
  technicianPopups = true,
  markerShowDistance = true,
  className,
  mapClassName,
}: {
  userPosition: { lat: number; lng: number };
  technicians: TechnicianMapItem[];
  labels: {
    mapAria: string;
    youAreHere: string;
    viewProfile: string;
    distanceKm: (km: number) => string;
    verified: string;
    rating: (value: number) => string;
  };
  /** Fiche détaillée dans la popup ; désactivé quand la liste est dans une sidebar. */
  technicianPopups?: boolean;
  /** Pastille distance sur l’épingle (liste déjà ailleurs). */
  markerShowDistance?: boolean;
  className?: string;
  mapClassName?: string;
}) {
  const [mounted, setMounted] = useState(false);
  const [basemap, setBasemap] = useMapBasemap();
  useEffect(() => {
    setMounted(true);
  }, []);

  const withCoords = useMemo(
    () =>
      technicians.filter(
        (t): t is TechnicianMapItem =>
          typeof t.latitude === "number" && typeof t.longitude === "number",
      ),
    [technicians],
  );

  const fallbackCenter: L.LatLngExpression = [
    userPosition.lat,
    userPosition.lng,
  ];

  const mapKey = `${userPosition.lat.toFixed(4)}-${userPosition.lng.toFixed(4)}-${withCoords.length}`;

  const defaultMapHeight = "h-[min(420px,55vh)]";

  if (!mounted) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-[var(--radius-lg)] border border-hairline bg-canvas text-sm text-muted",
          mapClassName ?? defaultMapHeight,
          className,
        )}
        role="status"
      >
        …
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[var(--radius-lg)] border border-hairline shadow-[var(--shadow-1)] [&_.leaflet-container]:z-0",
        className,
      )}
    >
      <MapContainer
        key={mapKey}
        center={fallbackCenter}
        zoom={basemap === "satellite" ? 15 : 13}
        scrollWheelZoom
        className={cn("w-full", mapClassName ?? defaultMapHeight)}
        aria-label={labels.mapAria}
      >
        <MapBasemapLayers basemap={basemap} />
        <div className="leaflet-top leaflet-left mt-2 ml-2 !pointer-events-none">
          <MapBasemapControl value={basemap} onChange={setBasemap} />
        </div>
        <MapViewport user={userPosition} technicians={withCoords} />
        <Marker
          position={[userPosition.lat, userPosition.lng]}
          icon={userIcon()}
          title={labels.youAreHere}
          zIndexOffset={2000}
        >
          <Popup>
            <p className="text-sm font-semibold">{labels.youAreHere}</p>
          </Popup>
        </Marker>
        {withCoords.map((tech) => (
          <Marker
            key={tech.user_id}
            position={[tech.latitude, tech.longitude]}
            icon={technicianIcon(tech, { showDistance: markerShowDistance })}
            title={tech.display_name}
            zIndexOffset={1000}
          >
            <Tooltip
              interactive
              sticky
              direction="top"
              offset={[0, markerShowDistance ? -48 : -42]}
              className="multitech-map-tooltip"
            >
              <TechnicianMapHoverCard tech={tech} labels={labels} />
            </Tooltip>
            {technicianPopups ? (
              <Popup>
                <TechnicianMapHoverCard tech={tech} labels={labels} />
              </Popup>
            ) : null}
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}