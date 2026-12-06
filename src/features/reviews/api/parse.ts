import { z } from "zod";

const reviewSchema = z.object({
  id: z.string(),
  mission_id: z.string(),
  request_id: z.string(),
  client_user_id: z.string(),
  technician_user_id: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  photo_file_ids: z.array(z.string()),
  status: z.string(),
  technician_response: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

const reviewListSchema = z.object({
  items: z.array(reviewSchema),
  next_cursor: z.string().nullable().optional(),
});

const missionListSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      request_id: z.string(),
      status: z.string(),
      technician_user_id: z.string(),
    }),
  ),
});

export type Review = z.infer<typeof reviewSchema>;
export type ReviewList = z.infer<typeof reviewListSchema>;

export function parseReview(payload: unknown) {
  return reviewSchema.parse(payload);
}

export function parseReviewList(payload: unknown) {
  return reviewListSchema.parse(payload);
}

export function parseMissionsForReview(payload: unknown) {
  return missionListSchema.parse(payload);
}
