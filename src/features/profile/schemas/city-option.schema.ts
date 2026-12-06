import { z } from "zod";

/** Entrée ville du référentiel admin (réponse typée côté client). */
export const cityOptionSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  active: z.boolean().optional(),
});

export const cityListSchema = z.array(cityOptionSchema);

export type CityOption = z.infer<typeof cityOptionSchema>;
