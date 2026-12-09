"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { technicianKeys } from "@/features/technician-workspace/api/keys";
import { parseSpecialties } from "@/features/technician-workspace/api/parse";
import { PILOT_SPECIALTIES } from "@/lib/referential/pilot-specialties";
import { ApiClientError } from "@/lib/api/problem";

const pilot = PILOT_SPECIALTIES.map((s) => ({
  id: s.id,
  code: s.code,
  label: s.label,
}));

export function useSpecialtiesQuery() {
  return useQuery({
    queryKey: technicianKeys.specialties(),
    staleTime: 10 * 60_000,
    queryFn: async () => {
      try {
        const data = await apiFetch<unknown>("/api/v1/referential/specialties");
        const parsed = parseSpecialties(data);
        return parsed.length > 0 ? parsed : pilot;
      } catch (error) {
        if (
          error instanceof ApiClientError &&
          (error.status === 401 || error.status === 403)
        ) {
          return pilot;
        }
        // Référentiel public : catalogue local si l’API est lente ou injoignable.
        return pilot;
      }
    },
  });
}
