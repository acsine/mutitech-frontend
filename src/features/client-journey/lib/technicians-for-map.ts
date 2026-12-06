import type { PublicTechnicianCard } from "@/features/client-journey/api/parse";
import { haversineKm } from "@/features/client-journey/lib/haversine-km";
import { withMapCoordinates } from "@/features/client-journey/lib/technician-map-fallback";

export type TechnicianWithDistance = PublicTechnicianCard & {
  latitude: number;
  longitude: number;
  distance_km: number;
};

/** Prépare la liste carte : coords + distance depuis l’utilisateur, triée par proximité. */
export function techniciansForMap(
  items: PublicTechnicianCard[],
  user: { lat: number; lng: number },
): TechnicianWithDistance[] {
  const withCoords = withMapCoordinates(items);
  return withCoords
    .map((tech) => ({
      ...tech,
      distance_km:
        tech.distance_km ??
        haversineKm(user.lat, user.lng, tech.latitude, tech.longitude),
    }))
    .sort((a, b) => a.distance_km - b.distance_km);
}