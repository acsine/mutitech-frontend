"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { clientJourneyKeys } from "@/features/client-journey/api/keys";
import {
  parseDirectory,
  parsePublicTechnician,
  parseReputation,
} from "@/features/client-journey/api/parse";

export function useTechnicianDirectory(filters: {
  specialtyId?: string;
  cityId?: string;
  minRating?: number;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  limit?: number;
  /** Recherche serveur — envoyée uniquement si ≥ 3 caractères. */
  search?: string;
}) {
  return useInfiniteQuery({
    queryKey: clientJourneyKeys.directory(filters),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set("cursor", pageParam);
      if (filters.specialtyId) params.set("specialty_id", filters.specialtyId);
      if (filters.cityId) params.set("city_id", filters.cityId);
      if (filters.minRating != null)
        params.set("min_rating", String(filters.minRating));
      if (filters.latitude != null) params.set("latitude", String(filters.latitude));
      if (filters.longitude != null) params.set("longitude", String(filters.longitude));
      if (filters.radiusKm != null) params.set("radius_km", String(filters.radiusKm));
      if (filters.limit != null) params.set("limit", String(filters.limit));
      if (filters.search && filters.search.length >= 3) {
        params.set("q", filters.search);
      }
      const data = await apiFetch<unknown>(`/api/v1/technicians?${params}`);
      return parseDirectory(data);
    },
    getNextPageParam: (last) =>
      last.has_more ? (last.next_cursor ?? undefined) : undefined,
  });
}

export function useTechnicianPublicProfile(userId: string) {
  return useQuery({
    queryKey: clientJourneyKeys.technician(userId),
    enabled: Boolean(userId),
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/technicians/${userId}/public`);
      return parsePublicTechnician(data);
    },
  });
}

export function useTechnicianReputation(userId: string) {
  return useQuery({
    queryKey: clientJourneyKeys.technicianReviews(userId),
    enabled: Boolean(userId),
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/technicians/${userId}/reputation`);
      return parseReputation(data);
    },
  });
}
