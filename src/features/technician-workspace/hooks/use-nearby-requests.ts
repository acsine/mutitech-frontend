"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { technicianKeys } from "@/features/technician-workspace/api/keys";
import { parseNearby } from "@/features/technician-workspace/api/parse";
import { useGeoPreferencesStore } from "@/features/technician-workspace/store/geo-preferences";

export function useNearbyRequestsQuery(enabled: boolean) {
  const latitude = useGeoPreferencesStore((s) => s.latitude);
  const longitude = useGeoPreferencesStore((s) => s.longitude);
  const distanceFilterKm = useGeoPreferencesStore((s) => s.distanceFilterKm);

  return useQuery({
    queryKey: technicianKeys.nearby(latitude, longitude, distanceFilterKm),
    enabled,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (latitude !== null && longitude !== null) {
        params.set("latitude", String(latitude));
        params.set("longitude", String(longitude));
      }
      if (distanceFilterKm !== null && distanceFilterKm > 0) {
        params.set("radius_km", String(distanceFilterKm));
      }
      const qs = params.toString();
      const data = await apiFetch<unknown>(
        `/api/v1/requests/nearby${qs ? `?${qs}` : ""}`,
      );
      return parseNearby(data);
    },
  });
}
