"use client";

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { apiFetch } from "@/lib/api/client";
import { PILOT_SPECIALTIES } from "@/lib/referential/pilot-specialties";

const specialtySchema = z.object({
  id: z.string(),
  code: z.string(),
  label: z.string(),
});

export type PublicSpecialty = z.infer<typeof specialtySchema>;

const pilotFallback: PublicSpecialty[] = PILOT_SPECIALTIES.map((s) => ({
  id: s.id,
  code: s.code,
  label: s.label,
}));

export function usePublicSpecialtiesQuery() {
  return useQuery({
    queryKey: ["referential", "specialties"],
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/referential/specialties");
      const parsed = z.array(specialtySchema).safeParse(data);
      if (parsed.success && parsed.data.length > 0) {
        return parsed.data;
      }
      return pilotFallback;
    },
  });
}