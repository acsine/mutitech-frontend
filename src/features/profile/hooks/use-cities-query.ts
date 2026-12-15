"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { profileKeys } from "@/features/profile/api/keys";
import { parseCities } from "@/features/profile/api/parse";
import { ApiClientError } from "@/lib/api/problem";
import { PILOT_CITIES } from "@/lib/referential/pilot-cities";
import type { CityOption } from "@/features/profile/schemas/city-option.schema";

const pilotOptions: CityOption[] = PILOT_CITIES.map((city) => ({
  id: city.id,
  name: city.label,
  active: true,
}));

/**
 * Villes pour le profil : référentiel admin si accessible, sinon villes pilotes CDC.
 */
export function useCitiesQuery() {
  return useQuery({
    queryKey: profileKeys.cities(),
    staleTime: 5 * 60_000,
    queryFn: async () => {
      try {
        const data = await apiFetch<unknown>("/api/v1/admin/cities?limit=100", {
          method: "GET",
        });
        const parsed = parseCities(data).filter((c) => c.active !== false);
        return parsed.length > 0 ? parsed : pilotOptions;
      } catch (error) {
        if (
          error instanceof ApiClientError &&
          (error.status === 403 || error.status === 401)
        ) {
          return pilotOptions;
        }
        throw error;
      }
    },
  });
}
