"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { technicianKeys } from "@/features/technician-workspace/api/keys";
import { parseNearby } from "@/features/technician-workspace/api/parse";
import { sortNearbyRequests } from "@/features/technician-workspace/lib/nearby-sort";
import { useGeoPreferencesStore } from "@/features/technician-workspace/store/geo-preferences";

export function useNearbyRequestsQuery(enabled: boolean) {
  const latitude = useGeoPreferencesStore((s) => s.latitude);
  const longitude = useGeoPreferencesStore((s) => s.longitude);
  const radiusKm = useGeoPreferencesStore((s) => s.radiusKm);
  const sort = useGeoPreferencesStore((s) => s.sort);

  return useQuery({
    queryKey: technicianKeys.nearby(latitude ?? 0, longitude ?? 0, radiusKm),
    enabled: enabled && latitude !== null && longitude !== null,
    queryFn: async () => {
      const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        radius_km: String(radiusKm),
      });
      const data = await apiFetch<unknown>(`/api/v1/requests/nearby?${params}`);
      const items = parseNearby(data);
      return sortNearbyRequests(items, sort);
    },
  });
}
