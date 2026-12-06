"use client";

import { useMemo } from "react";
import { CAMEROON_CITIES } from "@/lib/referential/cameroon-cities";
import { districtsForCityId } from "@/lib/referential/cameroon-districts";

export type CameroonCityOption = {
  id: string;
  label: string;
};

/** Villes du Cameroun triées (inscription, profil). */
export function useCameroonCitiesOptions(): CameroonCityOption[] {
  return useMemo(
    () =>
      [...CAMEROON_CITIES]
        .map((c) => ({ id: c.id, label: c.name }))
        .sort((a, b) => a.label.localeCompare(b.label, "fr")),
    [],
  );
}

/** Quartiers dépendants de la ville sélectionnée. */
export function useCameroonDistrictsOptions(cityId: string | undefined): readonly string[] {
  return useMemo(() => {
    if (!cityId) return [];
    return districtsForCityId(cityId);
  }, [cityId]);
}

export function cameroonCityLabel(cityId: string): string {
  return CAMEROON_CITIES.find((c) => c.id === cityId)?.name ?? cityId;
}