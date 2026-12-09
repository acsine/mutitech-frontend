import type { NearbyRequest } from "@/features/technician-workspace/api/parse";
import type { NearbySortKey } from "@/features/technician-workspace/store/geo-preferences";

const urgencyWeight: Record<string, number> = {
  urgent: 4,
  critical: 4,
  high: 3,
  medium: 2,
  normal: 1,
  low: 0,
};

/** Tri côté client selon le critère choisi (réactif aux tabs). */
export function sortNearbyRequests(
  items: NearbyRequest[],
  sort: NearbySortKey,
): NearbyRequest[] {
  const copy = [...items];
  if (sort === "distance") {
    copy.sort((a, b) => a.distance_m - b.distance_m);
    return copy;
  }
  if (sort === "urgency") {
    copy.sort((a, b) => {
      const ua = urgencyWeight[a.urgency.toLowerCase()] ?? 0;
      const ub = urgencyWeight[b.urgency.toLowerCase()] ?? 0;
      if (ub !== ua) return ub - ua;
      return a.distance_m - b.distance_m;
    });
    return copy;
  }
  // Ancienneté : fallback sur l’identifiant (proxy ordre création) si pas de date API.
  copy.sort((a, b) => {
    const cmp = a.request_id.localeCompare(b.request_id);
    if (cmp !== 0) return cmp;
    return a.distance_m - b.distance_m;
  });
  return copy.reverse();
}