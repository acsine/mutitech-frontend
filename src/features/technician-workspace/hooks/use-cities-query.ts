"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { technicianKeys } from "@/features/technician-workspace/api/keys";
import { PILOT_CITIES } from "@/lib/referential/pilot-cities";
import { ApiClientError } from "@/lib/api/problem";
import { z } from "zod";

const citySchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    active: z.boolean().optional(),
  }),
);

const fallback = PILOT_CITIES.map((c) => ({
  id: c.id,
  name: c.label,
  active: true,
}));

export function useTechnicianCitiesQuery() {
  return useQuery({
    queryKey: [...technicianKeys.all, "cities"] as const,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      try {
        const data = await apiFetch<unknown>("/api/v1/referential/cities");
        const parsed = citySchema.parse(data).filter((c) => c.active !== false);
        return parsed.length > 0 ? parsed : fallback;
      } catch (error) {
        if (
          error instanceof ApiClientError &&
          (error.status === 401 || error.status === 403)
        ) {
          return fallback;
        }
        throw error;
      }
    },
  });
}
