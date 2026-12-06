import type { NearbyRequest } from "@/features/technician-workspace/api/parse";
import type { NearbySortKey } from "@/features/technician-workspace/store/geo-preferences";

const urgencyWeight: Record<string, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

/** Trie côté client (l’API ne propose pas encore de tri) selon le critère choisi. */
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
      const ua = urgencyWeight[a.urgency] ?? 0;
      const ub = urgencyWeight[b.urgency] ?? 0;
      if (ub !== ua) return ub - ua;
      return a.distance_m - b.distance_m;
    });
    return copy;
  }
  copy.sort((a, b) => {
    const da = a.estimated_minutes;
    const db = b.estimated_minutes;
    if (db !== da) return db - da;
    return a.distance_m - b.distance_m;
  });
  return copy;
}
