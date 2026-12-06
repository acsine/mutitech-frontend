"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { createIdempotencyKey } from "@/lib/idempotency";
import { reviewKeys } from "@/features/reviews/api/keys";
import {
  parseMissionsForReview,
  parseReview,
  parseReviewList,
} from "@/features/reviews/api/parse";
import type { ReviewCreateValues } from "@/features/reviews/schemas/review.schema";

export function useMissionContext(missionId: string) {
  return useQuery({
    queryKey: reviewKeys.mission(missionId),
    enabled: Boolean(missionId),
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/missions?limit=100");
      const parsed = parseMissionsForReview(data);
      const mission = parsed.items.find((m) => m.id === missionId);
      if (!mission) throw new Error("Mission introuvable.");
      return mission;
    },
  });
}

export function useMissionReviewQuery(missionId: string) {
  return useQuery({
    queryKey: [...reviewKeys.mission(missionId), "existing"],
    enabled: Boolean(missionId),
    retry: (count, error) => {
      if (error instanceof Error && /404|introuvable/i.test(error.message))
        return false;
      return count < 1;
    },
    queryFn: async () => {
      try {
        const data = await apiFetch<unknown>(`/api/v1/missions/${missionId}/review`);
        return parseReview(data);
      } catch (error) {
        if (error instanceof Error && /404|introuvable/i.test(error.message))
          return null;
        throw error;
      }
    },
  });
}

export function useCreateReviewMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      missionId,
      values,
    }: {
      missionId: string;
      values: ReviewCreateValues;
    }) => {
      const data = await apiFetch<unknown>("/api/v1/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        idempotencyKey: createIdempotencyKey("review"),
        body: JSON.stringify({
          mission_id: missionId,
          rating: values.rating,
          comment: values.comment ?? null,
          photo_file_ids: values.photoFileIds ?? [],
        }),
      });
      return parseReview(data);
    },
    onSuccess: (_res, vars) => {
      void qc.invalidateQueries({ queryKey: reviewKeys.mission(vars.missionId) });
    },
  });
}

export function useTechnicianReviewsInfinite(technicianUserId: string) {
  return useInfiniteQuery({
    queryKey: reviewKeys.technician(technicianUserId),
    enabled: Boolean(technicianUserId),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      params.set("limit", "20");
      if (pageParam) params.set("cursor", pageParam);
      const data = await apiFetch<unknown>(
        `/api/v1/technicians/${technicianUserId}/reviews?${params}`,
      );
      return parseReviewList(data);
    },
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
}

export function useRespondReviewMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      reviewId,
      response,
    }: {
      reviewId: string;
      response: string;
    }) => {
      const data = await apiFetch<unknown>(`/api/v1/reviews/${reviewId}/response`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ response }),
      });
      return parseReview(data);
    },
    onSuccess: (review) => {
      void qc.invalidateQueries({
        queryKey: reviewKeys.technician(review.technician_user_id),
      });
    },
  });
}

export function useReportReviewMutation() {
  return useMutation({
    mutationFn: async ({ reviewId, reason }: { reviewId: string; reason: string }) => {
      await apiFetch(`/api/v1/reviews/${reviewId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
    },
  });
}
