"use client";

import { useEffect } from "react";
import type { TechnicianZone } from "@/features/technician-workspace/hooks/use-technician-zones";
import { useGeoPreferencesStore } from "@/features/technician-workspace/store/geo-preferences";

/**
 * Utilise le centre de la zone d’intervention enregistrée tant que l’utilisateur
 * n’a pas activé la géolocalisation navigateur (écran demandes proches).
 */
export function useBootstrapTechnicianGeo(zones: TechnicianZone[] | undefined) {
  const latitude = useGeoPreferencesStore((s) => s.latitude);
  const longitude = useGeoPreferencesStore((s) => s.longitude);
  const setPosition = useGeoPreferencesStore((s) => s.setPosition);

  useEffect(() => {
    if (latitude !== null && longitude !== null) {
      return;
    }
    const primary = zones?.[0];
    if (!primary || primary.latitude == null || primary.longitude == null) {
      return;
    }
    setPosition(primary.latitude, primary.longitude);
  }, [zones, latitude, longitude, setPosition]);
}