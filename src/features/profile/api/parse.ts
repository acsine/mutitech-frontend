import type { components } from "@/lib/api/schema";
import { cityListSchema } from "@/features/profile/schemas/city-option.schema";
import { z } from "zod";

export type UserProfile = components["schemas"]["UserProfileResponse"];
export type SessionItem = components["schemas"]["SessionItem"];
export type NotificationPreferences = components["schemas"]["PreferencesResponse"];
export type TechnicianProfile = components["schemas"]["TechnicianProfileResponse"];

const userProfileSchema = z.object({
  id: z.string(),
  email: z.string(),
  display_name: z.string(),
  city: z.string().nullable().optional(),
  district: z.string().nullable().optional(),
  role: z.string(),
  status: z.string(),
  technician_verified: z.boolean(),
  locale: z.string(),
  created_at: z.string(),
  last_login_at: z.string().nullable().optional(),
});

const sessionListSchema = z.array(
  z.object({
    id: z.string(),
    device_id: z.string().nullable().optional(),
    device_label: z.string().nullable().optional(),
    platform: z.string().nullable().optional(),
    app_version: z.string().nullable().optional(),
    created_at: z.string(),
    expires_at: z.string(),
  }),
);

const notificationPrefsSchema = z.object({
  push_enabled: z.boolean(),
  email_enabled: z.boolean(),
  marketing_enabled: z.boolean(),
  updated_at: z.string(),
});

const signedUrlSchema = z.object({
  url: z.string(),
  expires_in: z.number(),
});

const presignSchema = z.object({
  file_id: z.string(),
  upload_url: z.string(),
  expires_in: z.number(),
});

const technicianProfileSchema = z
  .object({
    photo_file_id: z.string().nullable().optional(),
  })
  .passthrough();

export function parseUserProfile(payload: unknown): UserProfile {
  return userProfileSchema.parse(payload) as UserProfile;
}

export function parseCities(payload: unknown) {
  return cityListSchema.parse(payload);
}

export function parseSessions(payload: unknown): SessionItem[] {
  return sessionListSchema.parse(payload) as SessionItem[];
}

export function parseNotificationPrefs(payload: unknown): NotificationPreferences {
  return notificationPrefsSchema.parse(payload) as NotificationPreferences;
}

export function parseSignedUrl(payload: unknown) {
  return signedUrlSchema.parse(payload);
}

export function parsePresign(payload: unknown) {
  return presignSchema.parse(payload);
}

export function parseTechnicianProfile(payload: unknown): TechnicianProfile {
  return technicianProfileSchema.parse(payload) as TechnicianProfile;
}
