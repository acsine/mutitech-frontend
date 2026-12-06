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
  const setRadiusKm = useGeoPreferencesStore((s) => s.setRadiusKm);

  useEffect(() => {
    if (latitude !== null && longitude !== null) {
      return;
    }
    const primary = zones?.[0];
    if (!primary || primary.latitude == null || primary.longitude == null) {
      return;
    }
    setPosition(primary.latitude, primary.longitude);
    if (primary.radius_km && primary.radius_km >= 1) {
      setRadiusKm(Math.min(50, primary.radius_km));
    }
  }, [zones, latitude, longitude, setPosition, setRadiusKm]);
}