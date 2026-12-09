"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { PILOT_SPECIALTIES } from "@/lib/referential/pilot-specialties";
import { z } from "zod";

const specialtySchema = z.array(
  z.object({
    id: z.string(),
    code: z.string(),
    label: z.string(),
  }),
);

/** Spécialités publiques — formulaire d’inscription technicien (sans session). */
export function usePublicSpecialtiesQuery() {
  return useQuery({
    queryKey: ["referential", "specialties", "public"],
    staleTime: 10 * 60_000,
    queryFn: async () => {
      try {
        const data = await apiFetch<unknown>("/api/v1/referential/specialties");
        const parsed = specialtySchema.parse(data);
        return parsed.length > 0 ? parsed : [...PILOT_SPECIALTIES];
      } catch {
        return [...PILOT_SPECIALTIES];
      }
    },
  });
}