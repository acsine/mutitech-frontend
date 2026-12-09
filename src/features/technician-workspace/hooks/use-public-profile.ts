"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { technicianKeys } from "@/features/technician-workspace/api/keys";
import { parsePublicTechnician } from "@/features/technician-workspace/api/parse";
/** Aperçu fiche du technicien connecté (brouillon, en attente ou validé). */
export function useOwnPublicProfileQuery(enabled = true) {
  return useQuery({
    queryKey: [...technicianKeys.all, "public-preview"] as const,
    enabled,
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/me/technician/public-preview");
      return parsePublicTechnician(data);
    },
  });
}

/** Fiche publique d’un autre technicien (annuaire client). */
export function useTechnicianPublicCardQuery(userId: string) {
  return useQuery({
    queryKey: technicianKeys.publicCard(userId),
    enabled: Boolean(userId),
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/technicians/${userId}/public`);
      return parsePublicTechnician(data);
    },
  });
}
