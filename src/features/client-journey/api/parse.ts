import { z } from "zod";
import type { components } from "@/lib/api/schema";

export type TrackingResponse = components["schemas"]["TrackingResponse"];
export type RequestDetail = components["schemas"]["RequestDetailResponse"];
export type RequestSummary = components["schemas"]["RequestSummaryItem"];
export type QuoteResponse = components["schemas"]["QuoteResponse"];
export type PaymentResponse = components["schemas"]["PaymentResponse"];
export type Mission = components["schemas"]["MissionResponse"];
export type PublicTechnician = PublicTechnicianCard;

export type PublicTechnicianCard = {
  user_id: string;
  display_name: string;
  city_id: string | null;
  average_rating: number;
  years_experience: number;
  specialty_ids: string[];
  bio?: string | null;
  photo_url?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  distance_km?: number | null;
  trust_level?: string;
  technician_verified?: boolean;
  portfolio_urls?: string[];
};
export type ReputationPublic = components["schemas"]["TechnicianReputationPublic"];

const trackingSchema = z.object({
  tracking_code: z.string(),
  status: z.string(),
  urgency: z.string(),
  specialty_id: z.string(),
  description: z.string(),
  created_at: z.string(),
  expires_at: z.string().nullable().optional(),
  assignment_mode: z.string().nullable().optional(),
  photos_count: z.number().int().nonnegative().optional(),
  city_id: z.string().nullable().optional(),
});

export type GuestTracking = z.infer<typeof trackingSchema>;

const requestListSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      status: z.string(),
      specialty_id: z.string(),
      urgency: z.string(),
      description: z.string(),
      tracking_code: z.string(),
      quotes_count: z.number().int().nonnegative().optional().default(0),
      created_at: z.string(),
      expires_at: z.string(),
    }),
  ),
  next_cursor: z.string().nullable().optional(),
  has_more: z.boolean().optional(),
});

const quotePartLineSchema = z.object({
  label: z.string(),
  amount_xaf: z.number(),
});

const quoteItemSchema = z.object({
  id: z.string(),
  request_id: z.string(),
  technician_user_id: z.string(),
  labor_xaf: z.number(),
  parts_xaf: z.number(),
  delay_hours: z.number(),
  total_xaf: z.number(),
  valid_until: z.string(),
  status: z.string(),
  technician_message: z.string().nullable().optional(),
  parts_breakdown: z.array(quotePartLineSchema).optional().default([]),
  warranty_days: z.number().nullable().optional(),
  travel_included: z.boolean().optional().default(true),
});

const quoteListSchema = z.object({
  items: z.array(quoteItemSchema),
});

const requestDetailSchema = z.object({
  id: z.string(),
  status: z.string(),
  specialty_id: z.string(),
  description: z.string(),
  urgency: z.string(),
  assignment_mode: z.string(),
  location: z
    .object({
      latitude: z.number(),
      longitude: z.number(),
      obfuscated: z.boolean(),
    })
    .nullable(),
  phone: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  photo_file_ids: z.array(z.string()).max(10).optional().default([]),
  quotes_count: z.number().int().nonnegative().optional().default(0),
  created_at: z.string(),
  expires_at: z.string(),
});

const paymentChargeSchema = z.object({
  id: z.string(),
  requested_xaf: z.number(),
  provider_amount_xaf: z.number(),
  provider_fee_xaf: z.number().int().nonnegative().optional().default(0),
  booked_xaf: z.number(),
  commission_xaf: z.number(),
  net_xaf: z.number(),
  status: z.string(),
  provider_reference: z.string().nullable().optional(),
  provider_status: z.string().nullable().optional(),
  provider_last_synced_at: z.string().nullable().optional(),
  provider_transaction_reference: z.string().nullable().optional(),
  test_mode: z.boolean(),
  created_at: z.string(),
  confirmed_at: z.string().nullable().optional(),
});

const paymentSchema = z.object({
  id: z.string(),
  mission_id: z.string(),
  request_id: z.string(),
  amount_xaf: z.number(),
  due_xaf: z.number().optional().default(0),
  paid_xaf: z.number().optional().default(0),
  remaining_xaf: z.number().optional().default(0),
  min_charge_xaf: z.number().optional().default(1),
  estimated_provider_fee_xaf: z.number().int().nonnegative().optional().default(0),
  client_payable_xaf: z.number().int().nonnegative().optional().default(0),
  provider_charged_xaf: z.number().optional().default(0),
  test_mode: z.boolean().optional().default(false),
  commission_xaf: z.number(),
  net_xaf: z.number(),
  refunded_xaf: z.number(),
  mode: z.string(),
  status: z.string(),
  provider: z.string(),
  provider_reference: z.string().nullable().optional(),
  checkout_url: z.string().url().nullable().optional(),
  dispute_frozen: z.boolean(),
  hold_release_at: z.string().nullable().optional(),
  charges: z.array(paymentChargeSchema).optional().default([]),
  created_at: z.string(),
  confirmed_at: z.string().nullable().optional(),
  released_at: z.string().nullable().optional(),
  receipt: z
    .object({
      payment_id: z.string(),
      mission_id: z.string(),
      lines: z.array(
        z.object({
          label: z.string(),
          amount_xaf: z.number(),
        }),
      ),
      total_xaf: z.number(),
      commission_xaf: z.number(),
      net_xaf: z.number(),
      issued_at: z.string(),
    })
    .nullable()
    .optional(),
});

const missionListSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      request_id: z.string(),
      quote_id: z.string(),
      status: z.string(),
      technician_user_id: z.string(),
      route_links: z.record(z.string()).nullable().optional(),
    }),
  ),
});

const specialtySummarySchema = z.object({
  id: z.string(),
  code: z.string(),
  label: z.string(),
});

const directoryItemSchema = z.object({
  user_id: z.string(),
  display_name: z.string(),
  city_id: z.string().nullable(),
  average_rating: z.number(),
  years_experience: z.number(),
  specialty_ids: z.array(z.string()),
  specialties: z.array(specialtySummarySchema).optional().default([]),
  bio: z.string().nullable().optional(),
  photo_url: z.string().nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  distance_km: z.number().nullable().optional(),
  trust_level: z.string().optional(),
  technician_verified: z.boolean().optional(),
});

const directorySchema = z.object({
  items: z.array(directoryItemSchema),
  next_cursor: z.string().nullable().optional(),
  has_more: z.boolean().optional(),
});

const reputationSchema = z.object({
  technician_user_id: z.string(),
  average_rating: z.number(),
  review_count: z.number(),
  composite_score: z.number(),
  recent_reviews: z.array(z.any()),
});

export function parseRequestDetail(payload: unknown): RequestDetail {
  return requestDetailSchema.parse(payload) as RequestDetail;
}

const publicTechnicianSchema = z.object({
  user_id: z.string(),
  display_name: z.string(),
  city_id: z.string().nullable(),
  average_rating: z.number(),
  years_experience: z.number(),
  specialty_ids: z.array(z.string()),
  specialties: z.array(specialtySummarySchema).optional().default([]),
});

export function parsePublicTechnician(payload: unknown): PublicTechnician {
  return publicTechnicianSchema.parse(payload) as PublicTechnician;
}

export function parseTracking(payload: unknown): GuestTracking {
  return trackingSchema.parse(payload);
}

export function parseRequestList(payload: unknown) {
  return requestListSchema.parse(payload);
}

export function parseQuotes(payload: unknown): QuoteResponse[] {
  return quoteListSchema.parse(payload).items as QuoteResponse[];
}

export function parsePayment(payload: unknown): PaymentResponse {
  return paymentSchema.parse(payload) as PaymentResponse;
}

export function parseMissionList(payload: unknown) {
  return missionListSchema.parse(payload);
}

export function parseMission(payload: unknown): Mission {
  const items = missionListSchema.parse({ items: [payload] }).items;
  const first = items[0];
  if (!first) throw new Error("Mission invalide.");
  return first as Mission;
}

export function parseDirectory(payload: unknown) {
  return directorySchema.parse(payload);
}

export function parseReputation(payload: unknown): ReputationPublic {
  return reputationSchema.parse(payload) as ReputationPublic;
}
