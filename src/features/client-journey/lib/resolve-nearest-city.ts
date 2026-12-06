import { haversineKm } from "@/features/client-journey/lib/haversine-km";
import type { CameroonCityReferential } from "@/lib/referential/cameroon-cities";

/** Ville la plus proche (distance orthodromique) pour préremplir le select après GPS / carte. */
export function resolveNearestCity(
  latitude: number,
  longitude: number,
  cities: readonly CameroonCityReferential[],
): CameroonCityReferential | null {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || cities.length === 0) {
    return null;
  }
  let best = cities[0];
  if (!best) return null;
  let min = haversineKm(latitude, longitude, best.latitude, best.longitude);
  for (let i = 1; i < cities.length; i += 1) {
    const city = cities[i];
    if (!city) continue;
    const d = haversineKm(latitude, longitude, city.latitude, city.longitude);
    if (d < min) {
      min = d;
      best = city;
    }
  }
  return best;
}