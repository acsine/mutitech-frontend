import { z } from "zod";
import type { components } from "@/lib/api/schema";

export type TechnicianProfile = components["schemas"]["TechnicianProfileResponse"];
export type NearbyRequest = components["schemas"]["NearbyRequestCard"];
export type Mission = components["schemas"]["MissionResponse"];
export type RequestDetail = components["schemas"]["RequestDetailResponse"];
export type PublicTechnician = components["schemas"]["PublicTechnicianCard"];
export type QuoteResponse = components["schemas"]["QuoteResponse"];

const technicianProfileSchema = z
  .object({
    user_id: z.string(),
    status: z.string(),
    refusal_reason: z.string().nullable(),
    display_name: z.string(),
    bio: z.string().nullable().optional(),
    photo_file_id: z.string().nullable().optional(),
    city_id: z.string().nullable().optional(),
    years_experience: z.number(),
    average_rating: z.number(),
    submitted_at: z.string().nullable().optional(),
    validated_at: z.string().nullable().optional(),
  })
  .passthrough();

const specialtySchema = z.object({
  id: z.string(),
  code: z.string().optional(),
  label: z.string(),
});

const nearbySchema = z.array(
  z.object({
    request_id: z.string(),
    specialty_id: z.string(),
    urgency: z.string(),
    status: z.string(),
    description: z.string().optional().default(""),
    distance_m: z.number(),
    estimated_minutes: z.number(),
    location: z.object({
      latitude: z.number(),
      longitude: z.number(),
      obfuscated: z.boolean().optional(),
    }),
  }),
);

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
  next_cursor: z.string().nullable().optional(),
  has_more: z.boolean().optional(),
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
  created_at: z.string(),
  expires_at: z.string(),
});

const publicTechnicianSchema = z
  .object({
    user_id: z.string(),
    display_name: z.string(),
    city_id: z.string().nullable().optional(),
    average_rating: z.number(),
    years_experience: z.number(),
    specialty_ids: z.array(z.string()),
    specialties: z
      .array(
        z.object({
          id: z.string(),
          code: z.string(),
          label: z.string(),
        }),
      )
      .optional()
      .default([]),
    bio: z.string().nullable().optional(),
    photo_url: z.string().nullable().optional(),
    trust_level: z.string().optional(),
    technician_verified: z.boolean().optional(),
    portfolio_urls: z.array(z.string()).optional(),
  })
  .passthrough();

export function parseTechnicianProfile(payload: unknown): TechnicianProfile {
  return technicianProfileSchema.parse(payload) as TechnicianProfile;
}

export function parseSpecialties(payload: unknown) {
  return z.array(specialtySchema).parse(payload);
}

export function parseNearby(payload: unknown): NearbyRequest[] {
  return nearbySchema.parse(payload) as NearbyRequest[];
}

export function parseMissionList(payload: unknown) {
  return missionListSchema.parse(payload);
}

export function parseRequestDetail(payload: unknown): RequestDetail {
  return requestDetailSchema.parse(payload) as RequestDetail;
}

export function parsePublicTechnician(payload: unknown): PublicTechnician {
  return publicTechnicianSchema.parse(payload) as PublicTechnician;
}

const quoteSchema = z.object({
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
  parts_breakdown: z
    .array(z.object({ label: z.string(), amount_xaf: z.number() }))
    .optional()
    .default([]),
  warranty_days: z.number().nullable().optional(),
  travel_included: z.boolean().optional().default(true),
});

export function parseQuote(payload: unknown): QuoteResponse {
  return quoteSchema.parse(payload) as QuoteResponse;
}
