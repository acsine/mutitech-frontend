import { z } from "zod";

const referentialCitySchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    active: z.boolean().optional(),
  }),
);

export type ReferentialCity = z.infer<typeof referentialCitySchema>[number];

/** Parse la liste publique `/api/v1/referential/cities`. */
export function parseReferentialCities(payload: unknown): ReferentialCity[] {
  return referentialCitySchema.parse(payload);
}