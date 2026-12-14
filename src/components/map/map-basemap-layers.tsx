"use client";

import { TileLayer } from "react-leaflet";
import type { MapBasemapId } from "@/components/map/map-tiles";

const ESRI_IMAGERY_ATTRIBUTION =
  "Vue satellite &copy; <a href=\"https://www.esri.com/\">Esri</a>, Maxar, Earthstar Geographics et contributeurs";

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributeurs';

/** Tuiles : plan OpenStreetMap ou vue satellite (Esri). */
export function MapBasemapLayers({ basemap }: { basemap: MapBasemapId }) {
  if (basemap === "satellite") {
    return (
      <>
        <TileLayer
          attribution={ESRI_IMAGERY_ATTRIBUTION}
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          maxZoom={19}
        />
        <TileLayer
          attribution=""
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}"
          maxZoom={19}
          opacity={0.55}
        />
      </>
    );
  }

  return (
    <TileLayer
      attribution={OSM_ATTRIBUTION}
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      maxZoom={19}
    />
  );
}