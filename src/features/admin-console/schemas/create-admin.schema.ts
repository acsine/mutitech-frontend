import { z } from "zod";

export const createAdminSchema = z.object({
  email: z.string().email("Adresse e-mail invalide."),
  display_name: z.string().min(2).max(100),
  role: z.enum(["admin_moderator", "admin_principal"]),
});

export type CreateAdminValues = z.infer<typeof createAdminSchema>;
