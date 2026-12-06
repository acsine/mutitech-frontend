import { CAMEROON_CITIES } from "@/lib/referential/cameroon-cities";
import { districtsForCityId } from "@/lib/referential/cameroon-districts";

/** @deprecated Préférer `CAMEROON_CITIES` et `districtsForCityId`. */
export const PILOT_CITIES = CAMEROON_CITIES.map((c) => ({
  id: c.id,
  label: c.name,
}));

/** @deprecated Préférer `districtsForCityId`. */
export const PILOT_DISTRICTS: Record<string, string[]> = Object.fromEntries(
  CAMEROON_CITIES.map((c) => [c.id, [...districtsForCityId(c.id)]]),
);