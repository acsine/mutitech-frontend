export const technicianKeys = {
  all: ["technician-workspace"] as const,
  profile: () => [...technicianKeys.all, "profile"] as const,
  zones: () => [...technicianKeys.all, "zones"] as const,
  documents: () => [...technicianKeys.all, "documents"] as const,
  specialties: () => [...technicianKeys.all, "specialties"] as const,
  nearby: (lat: number | null, lng: number | null, distanceFilterKm: number | null) =>
    [...technicianKeys.all, "nearby", lat, lng, distanceFilterKm] as const,
  missions: (status?: string) =>
    [...technicianKeys.all, "missions", status ?? "all"] as const,
  request: (id: string) => [...technicianKeys.all, "request", id] as const,
  publicCard: (userId: string) => [...technicianKeys.all, "public", userId] as const,
};
