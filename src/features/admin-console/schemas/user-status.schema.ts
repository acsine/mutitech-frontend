import { z } from "zod";

export const userStatusSchema = z.object({
  status: z.enum(["active", "suspended", "anonymized"]),
  reason_code: z.string().min(2).max(64),
  reason: z.string().min(3, "Le motif doit comporter au moins 3 caractères."),
});

export type UserStatusValues = z.infer<typeof userStatusSchema>;
