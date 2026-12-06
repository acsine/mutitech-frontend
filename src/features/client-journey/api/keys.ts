export const clientJourneyKeys = {
  all: ["client-journey"] as const,
  directory: (filters: Record<string, string | number | undefined>) =>
    [...clientJourneyKeys.all, "directory", filters] as const,
  technician: (userId: string) =>
    [...clientJourneyKeys.all, "technician", userId] as const,
  technicianReviews: (userId: string) =>
    [...clientJourneyKeys.all, "technician-reviews", userId] as const,
  tracking: (code: string) => [...clientJourneyKeys.all, "tracking", code] as const,
  requests: () => [...clientJourneyKeys.all, "requests"] as const,
  request: (id: string) => [...clientJourneyKeys.all, "request", id] as const,
  quotes: (requestId: string) =>
    [...clientJourneyKeys.all, "quotes", requestId] as const,
  payment: (requestId: string) =>
    [...clientJourneyKeys.all, "payment", requestId] as const,
  missionForRequest: (requestId: string) =>
    [...clientJourneyKeys.all, "mission", requestId] as const,
  nearbyTechnicians: (lat: number, lng: number) =>
    [...clientJourneyKeys.all, "nearby-tech", lat, lng] as const,
};
