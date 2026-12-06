import { z } from "zod";
import { passwordMeetsPolicy } from "@/features/auth/lib/password-rules";

const emailSchema = z.string().trim().email("Adresse e-mail invalide.").max(254);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Mot de passe requis."),
  totp_code: z
    .string()
    .regex(/^\d{6}$/, "Code à 6 chiffres requis.")
    .optional(),
});

export const registerClientSchema = z
  .object({
    display_name: z
      .string()
      .trim()
      .min(2, "2 caractères minimum.")
      .max(100, "100 caractères maximum."),
    email: emailSchema,
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{8,15}$/, "Numéro de téléphone invalide."),
    city: z.string().min(1, "Ville requise."),
    district: z.string().trim().min(2, "Quartier requis.").max(120),
    password: z.string(),
    confirmPassword: z.string(),
    terms: z.boolean().refine((v) => v === true, {
      message: "Acceptation des conditions requise.",
    }),
    privacy: z.boolean().refine((v) => v === true, {
      message: "Acceptation de la politique requise.",
    }),
  })
  .superRefine((data, ctx) => {
    if (!passwordMeetsPolicy(data.password, data.email)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: "Mot de passe non conforme.",
      });
    }
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Les mots de passe ne correspondent pas.",
      });
    }
  });

export const registerTechnicianSchema = registerClientSchema;

export const otpSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Saisissez les 6 chiffres du code."),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: z.string(),
    confirmPassword: z.string(),
    email: emailSchema,
  })
  .superRefine((data, ctx) => {
    if (!passwordMeetsPolicy(data.password, data.email)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: "Mot de passe non conforme.",
      });
    }
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Les mots de passe ne correspondent pas.",
      });
    }
  });

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "Mot de passe actuel requis."),
    new_password: z.string(),
    confirm_password: z.string(),
    email: emailSchema,
  })
  .superRefine((data, ctx) => {
    if (!passwordMeetsPolicy(data.new_password, data.email)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["new_password"],
        message: "Mot de passe non conforme.",
      });
    }
    if (data.new_password !== data.confirm_password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirm_password"],
        message: "Les mots de passe ne correspondent pas.",
      });
    }
  });

export const totpConfirmSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Code à 6 chiffres requis."),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterClientValues = z.infer<typeof registerClientSchema>;
export type OtpValues = z.infer<typeof otpSchema>;
