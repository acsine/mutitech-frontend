"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { technicianKeys } from "@/features/technician-workspace/api/keys";
import type { components } from "@/lib/api/schema";
import type { CandidatureZoneValues } from "@/features/technician-workspace/schemas/candidature.schema";

type ZonePayload = components["schemas"]["ServiceZoneCreate"];
type SpecialtyLink = components["schemas"]["SpecialtyLink"];
type DocumentLink = components["schemas"]["DocumentLink"];

export function useSaveZonesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (zone: CandidatureZoneValues) => {
      const body: ZonePayload[] = [
        {
          mode: "radius",
          latitude: zone.latitude,
          longitude: zone.longitude,
          radius_km: zone.radiusKm,
        },
      ];
      await apiFetch<unknown>("/api/v1/me/technician/zones", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: technicianKeys.zones() });
    },
  });
}

export function useSaveSpecialtiesMutation() {
  return useMutation({
    mutationFn: async (payload: { specialtyIds: string[]; level?: string }) => {
      const body: SpecialtyLink[] = payload.specialtyIds.map((id) => ({
        specialty_id: id,
        level: payload.level ?? "standard",
      }));
      await apiFetch<unknown>("/api/v1/me/technician/specialties", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    },
  });
}

export function useLinkDocumentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: DocumentLink) => {
      await apiFetch<unknown>("/api/v1/me/technician/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: technicianKeys.documents() });
    },
  });
}
