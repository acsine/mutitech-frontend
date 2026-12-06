"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { clientJourneyKeys } from "@/features/client-journey/api/keys";
import { parseTracking } from "@/features/client-journey/api/parse";

export function useTrackingQuery(trackingCode: string) {
  return useQuery({
    queryKey: clientJourneyKeys.tracking(trackingCode),
    enabled: trackingCode.length >= 6,
    queryFn: async () => {
      const data = await apiFetch<unknown>(
        `/api/v1/requests/track/${encodeURIComponent(trackingCode)}`,
      );
      return parseTracking(data);
    },
  });
}
