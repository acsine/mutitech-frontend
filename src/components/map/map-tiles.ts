/** Styles de fond de carte (sans clé API). */

export type MapBasemapId = "street" | "satellite";

/** Premier affichage : plan (l’utilisateur bascule vers satellite s’il le souhaite). */
export const DEFAULT_MAP_BASEMAP: MapBasemapId = "street";

export const MAP_BASEMAP_STORAGE_KEY = "multitech-map-basemap";

export const DEFAULT_MAP_ZOOM = 15;