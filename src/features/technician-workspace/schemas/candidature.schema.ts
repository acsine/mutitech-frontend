import { z } from "zod";
import {
  SERVICE_ZONE_RADIUS_KM_MAX,
  SERVICE_ZONE_RADIUS_KM_MIN,
} from "@/features/technician-workspace/lib/service-zone";

export const candidatureIdentitySchema = z.object({
  displayName: z.string().trim().min(2, "Indiquez votre nom professionnel.").max(120),
  bio: z.string().trim().max(2000).optional(),
  photoFileId: z.string().min(1, "Ajoutez une photo professionnelle."),
  cityId: z.string().min(1, "Sélectionnez votre ville."),
});

export const candidatureZoneSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  radiusKm: z
    .number()
    .int()
    .min(SERVICE_ZONE_RADIUS_KM_MIN, `Rayon minimum ${SERVICE_ZONE_RADIUS_KM_MIN} km.`)
    .max(SERVICE_ZONE_RADIUS_KM_MAX, `Rayon maximum ${SERVICE_ZONE_RADIUS_KM_MAX} km.`),
});

export const candidatureSkillsSchema = z.object({
  specialtyIds: z.array(z.string()).min(1, "Choisissez au moins une spécialité."),
  yearsExperience: z.coerce
    .number()
    .int()
    .min(0, "Minimum 0 an.")
    .max(60, "Maximum 60 ans."),
});

export const candidatureDocumentsSchema = z.object({
  identityFileIds: z
    .array(z.string())
    .min(2, "Joignez le recto et le verso de votre CNI."),
  diplomaFileIds: z.array(z.string()).default([]),
  portfolioFileIds: z.array(z.string()).default([]),
});

export const candidatureConsentSchema = z.object({
  termsAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Acceptez les conditions pour soumettre la candidature.",
    }),
  }),
  privacyAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Acceptez la politique de confidentialité.",
    }),
  }),
});

export type CandidatureIdentityValues = z.infer<typeof candidatureIdentitySchema>;
export type CandidatureZoneValues = z.infer<typeof candidatureZoneSchema>;
export type CandidatureSkillsValues = z.infer<typeof candidatureSkillsSchema>;
export type CandidatureDocumentsValues = z.infer<typeof candidatureDocumentsSchema>;
export type CandidatureConsentValues = z.infer<typeof candidatureConsentSchema>;
