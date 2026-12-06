"use client";

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { apiFetch } from "@/lib/api/client";
import { technicianKeys } from "@/features/technician-workspace/api/keys";

const zonesSchema = z.array(
  z.object({
    mode: z.string(),
    latitude: z.number().nullable().optional(),
    longitude: z.number().nullable().optional(),
    radius_km: z.number().int().nullable().optional(),
  }),
);

export type TechnicianZone = z.infer<typeof zonesSchema>[number];

export function useTechnicianZonesQuery(enabled: boolean) {
  return useQuery({
    queryKey: technicianKeys.zones(),
    enabled,
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/me/technician/zones");
      return zonesSchema.parse(data);
    },
  });
}