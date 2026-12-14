"use client";

import { useCallback, useState } from "react";
import {
  DEFAULT_MAP_BASEMAP,
  MAP_BASEMAP_STORAGE_KEY,
  type MapBasemapId,
} from "@/components/map/map-tiles";

function readStoredBasemap(): MapBasemapId {
  if (typeof window === "undefined") return DEFAULT_MAP_BASEMAP;
  const stored = window.localStorage.getItem(MAP_BASEMAP_STORAGE_KEY);
  if (stored === "satellite" || stored === "street") return stored;
  if (stored === "topo") return "street";
  return DEFAULT_MAP_BASEMAP;
}

/** Préférence utilisateur du fond de carte (persistée en local). */
export function useMapBasemap(): readonly [MapBasemapId, (id: MapBasemapId) => void] {
  const [basemap, setBasemap] = useState<MapBasemapId>(readStoredBasemap);

  const set = useCallback((id: MapBasemapId) => {
    setBasemap(id);
    window.localStorage.setItem(MAP_BASEMAP_STORAGE_KEY, id);
  }, []);

  return [basemap, set] as const;
}