/** Styles de fond de carte (sans clé API). */

export type MapBasemapId = "satellite" | "topo" | "street";

export const DEFAULT_MAP_BASEMAP: MapBasemapId = "satellite";

export const MAP_BASEMAP_STORAGE_KEY = "multitech-map-basemap";