import { CAMEROON_CITIES } from "@/lib/referential/cameroon-cities";

/** Fait correspondre un id ville inscription (slug) ou libellé au référentiel API. */
export function resolveCandidatureCityId(
  draftCityId: string | undefined,
  apiCities: readonly { id: string; name: string }[],
): string | undefined {
  if (!draftCityId) return undefined;
  const direct = apiCities.find((c) => c.id === draftCityId);
  if (direct) return direct.id;
  const slug = CAMEROON_CITIES.find((c) => c.id === draftCityId);
  if (!slug) return draftCityId;
  const byName = apiCities.find(
    (c) => c.name.toLowerCase() === slug.name.toLowerCase(),
  );
  return byName?.id ?? draftCityId;
}