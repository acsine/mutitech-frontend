import { z } from "zod";

export const candidatureSchema = z.object({
  user_id: z.string(),
  status: z.string(),
  refusal_reason: z.string().nullable(),
  display_name: z.string(),
  bio: z.string().nullable(),
  photo_file_id: z.string().nullable(),
  city_id: z.string().nullable(),
  years_experience: z.number(),
  average_rating: z.number(),
  submitted_at: z.string().nullable(),
  validated_at: z.string().nullable(),
});

export type CandidatureItem = z.infer<typeof candidatureSchema>;

export const candidatureListPageSchema = z.object({
  items: z.array(candidatureSchema),
  next_cursor: z.string().nullable().optional(),
  has_more: z.boolean().default(false),
});

const specialtySummarySchema = z.object({
  id: z.string(),
  code: z.string(),
  label: z.string(),
});

const serviceZoneSchema = z.object({
  mode: z.string(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  radius_km: z.number().nullable().optional(),
});

const technicianDocumentSchema = z.object({
  file_id: z.string(),
  doc_type: z.string(),
});

export const candidatureDetailSchema = candidatureSchema.extend({
  email: z.string(),
  account_city: z.string().nullable().optional(),
  district: z.string().nullable().optional(),
  specialties: z.array(specialtySummarySchema).default([]),
  service_zone: serviceZoneSchema.nullable().optional(),
  documents: z.array(technicianDocumentSchema).default([]),
});

export type CandidatureDetail = z.infer<typeof candidatureDetailSchema>;

export const adminUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  display_name: z.string(),
  city: z.string().nullable().optional(),
  district: z.string().nullable().optional(),
  role: z.string(),
  status: z.string(),
  technician_verified: z.boolean(),
  created_at: z.string(),
  last_login_at: z.string().nullable().optional(),
});

export type AdminUserItem = z.infer<typeof adminUserSchema>;

export const paginatedUsersSchema = z.object({
  items: z.array(adminUserSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  pages: z.number(),
});

export const adminUserDetailSchema = adminUserSchema.extend({
  status_reason: z.string().nullable().optional(),
  email_verified_at: z.string().nullable().optional(),
  must_change_password: z.boolean(),
  active_sessions_count: z.number().int(),
  technician_profile_status: z.string().nullable().optional(),
  mfa_enabled: z.boolean().optional(),
});

export type AdminUserDetail = z.infer<typeof adminUserDetailSchema>;

export const disputeSchema = z.object({
  id: z.string(),
  request_id: z.string(),
  mission_id: z.string(),
  opened_by_user_id: z.string(),
  opener_role: z.string(),
  status: z.string(),
  reason: z.string(),
  evidence_file_ids: z.array(z.string()),
  evidence_note: z.string().nullable(),
  decision: z.string().nullable(),
  decision_reason: z.string().nullable(),
  payment_effect: z.string().nullable(),
  payment_refund_xaf: z.number().nullable(),
  decided_by_user_id: z.string().nullable(),
  decided_at: z.string().nullable(),
  created_at: z.string(),
  closed_at: z.string().nullable(),
});

export type DisputeItem = z.infer<typeof disputeSchema>;

export const disputeListSchema = z.object({
  items: z.array(disputeSchema),
  next_cursor: z.string().nullable(),
});

export const moderationCaseSchema = z.object({
  id: z.string(),
  resource_type: z.string(),
  resource_id: z.string(),
  source: z.string(),
  status: z.string(),
  report_reason: z.string().nullable(),
  resolved_by_user_id: z.string().nullable(),
  resolution_note: z.string().nullable(),
  resolved_at: z.string().nullable(),
  created_at: z.string(),
});

export const moderationListSchema = z.object({
  items: z.array(moderationCaseSchema),
});

export const auditItemSchema = z.object({
  id: z.string(),
  actor_user_id: z.string().nullable(),
  actor_email: z.string().nullable().optional(),
  action: z.string(),
  resource_type: z.string(),
  resource_id: z.string().nullable(),
  reason: z.string().nullable(),
  metadata_json: z.record(z.unknown()).optional(),
  created_at: z.string(),
});

export type AuditItem = z.infer<typeof auditItemSchema>;

export const auditListSchema = z.object({
  items: z.array(auditItemSchema),
  next_cursor: z.string().nullable().optional(),
  has_more: z.boolean().default(false),
});

export const adminRequestListItemSchema = z.object({
  id: z.string(),
  tracking_code: z.string(),
  status: z.string(),
  specialty_id: z.string(),
  urgency: z.string(),
  description: z.string(),
  client_user_id: z.string().nullable(),
  phone: z.string(),
  city_id: z.string().nullable(),
  assigned_technician_id: z.string().nullable(),
  mission_status: z.string().nullable(),
  quotes_count: z.number().int(),
  photos_count: z.number().int(),
  created_at: z.string(),
  expires_at: z.string(),
});

export type AdminRequestListItem = z.infer<typeof adminRequestListItemSchema>;

export const adminRequestListPageSchema = z.object({
  items: z.array(adminRequestListItemSchema),
  next_cursor: z.string().nullable().optional(),
  has_more: z.boolean().default(false),
});

export const adminRequestDetailSchema = z.object({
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
    .nullable()
    .optional(),
  phone: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  photo_file_ids: z.array(z.string()),
  created_at: z.string(),
  expires_at: z.string(),
  tracking_code: z.string(),
  client_user_id: z.string().nullable(),
  city_id: z.string().nullable(),
  district_id: z.string().nullable(),
  assigned_technician_id: z.string().nullable(),
  mission_id: z.string().nullable(),
  mission_status: z.string().nullable(),
  quotes_count: z.number().int(),
  open_dispute: z.boolean(),
});

export type AdminRequestDetail = z.infer<typeof adminRequestDetailSchema>;

export const adminRequestQuotesSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      request_id: z.string(),
      technician_user_id: z.string(),
      labor_xaf: z.number(),
      parts_xaf: z.number(),
      delay_hours: z.number(),
      total_xaf: z.number(),
      valid_until: z.string(),
      status: z.string(),
    }),
  ),
});

export const kpiSnapshotSchema = z.object({
  snapshot_date: z.string(),
  metrics: z.record(z.number()),
  created_at: z.string(),
});

export const specialtySchema = z.object({
  id: z.string(),
  code: z.string(),
  label: z.string(),
  active: z.boolean().optional(),
});

export const citySchema = z.object({
  id: z.string(),
  name: z.string(),
  active: z.boolean().optional(),
});

export const districtSchema = z.object({
  id: z.string(),
  city_id: z.string(),
  name: z.string(),
  active: z.boolean().optional(),
});

export const settingSchema = z.object({
  key: z.string(),
  value: z.record(z.unknown()),
  description: z.string().nullable().optional(),
});

export const adminSignedUrlSchema = z.object({
  url: z.string().min(1),
});

export const platformSettingCatalogItemSchema = z.object({
  key: z.string(),
  label_fr: z.string(),
  description_fr: z.string(),
  category: z.string(),
  value: z.record(z.unknown()),
  is_default: z.boolean(),
});

export const createAdminResponseSchema = z.object({
  user_id: z.string(),
  email: z.string(),
  display_name: z.string(),
  role: z.string(),
  message: z.string(),
});
