import { z } from "zod";
import {
  getCameroonPhoneIssue,
  normalizeCameroonPhoneForApi,
} from "@/lib/phone/cameroon-phone";
import { getOptionalEmailIssue } from "@/lib/email/email-field";

export const declarationStepCategorySchema = z.object({
  specialtyId: z.string().min(1, "Choisissez une catégorie."),
  assignmentMode: z.enum(["platform", "choose"]),
});

export const declarationStepDetailsSchema = z.object({
  description: z
    .string()
    .min(10, "Décrivez la panne en au moins 10 caractères.")
    .max(2000),
  photoFileIds: z.array(z.string()).max(10).default([]),
});

export const declarationStepLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  cityId: z.string().optional(),
  districtId: z.string().optional(),
  landmarkNote: z.string().max(200).optional(),
});

const phoneFieldSchema = z
  .string()
  .superRefine((value, ctx) => {
    const issue = getCameroonPhoneIssue(value);
    if (issue === "required") {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Indiquez votre numéro de téléphone." });
      return;
    }
    if (issue === "incomplete") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Le numéro doit comporter 9 chiffres après +237.",
      });
      return;
    }
    if (issue === "invalid") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Numéro camerounais invalide (commence par 2 ou 6–9).",
      });
    }
  })
  .transform((value) => normalizeCameroonPhoneForApi(value));

const emailFieldSchema = z.string().superRefine((value, ctx) => {
  const issue = getOptionalEmailIssue(value);
  if (issue === "invalid") {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Adresse e-mail invalide.",
    });
  }
});

export const declarationStepContactSchema = z.object({
  phone: phoneFieldSchema,
  email: emailFieldSchema,
  urgency: z.enum(["normal", "urgent"]),
  turnstileToken: z.string().min(1, "Validez le captcha."),
});

export const declarationDraftSchema = declarationStepCategorySchema
  .merge(declarationStepDetailsSchema)
  .merge(declarationStepLocationSchema)
  .merge(declarationStepContactSchema);

export type DeclarationDraft = z.infer<typeof declarationDraftSchema>;

function firstValidCameroonPhone(...candidates: Array<string | null | undefined>): string {
  for (const candidate of candidates) {
    if (!candidate?.trim()) continue;
    if (getCameroonPhoneIssue(candidate) === null) {
      return candidate.trim();
    }
  }
  return "";
}

/**
 * Contact pour la déclaration connectée : session + brouillon + téléphone mémorisé à l'inscription.
 */
export function resolveDeclarationContact(input: {
  sessionEmail?: string | null;
  draftEmail?: string;
  draftPhone?: string;
  pendingPhone?: string | null;
  storedPhone?: string | null;
}): { phone: string; email: string } {
  const phone = firstValidCameroonPhone(
    input.draftPhone,
    input.pendingPhone,
    input.storedPhone,
  );
  const email = (input.sessionEmail?.trim() || input.draftEmail?.trim() || "").trim();
  return { phone, email };
}
