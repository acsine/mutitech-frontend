import { CAMEROON_CITIES } from "@/lib/referential/cameroon-cities";

type ReferentialCity = {
  id: string;
  name?: string;
  label?: string;
};

function referentialCityLabel(city: ReferentialCity): string {
  return (city.name ?? city.label ?? "").trim();
}

/** Fait correspondre un id ville inscription (slug) ou libellé au référentiel API. */
export function resolveCandidatureCityId(
  draftCityId: string | undefined,
  apiCities: readonly ReferentialCity[],
): string | undefined {
  if (!draftCityId) return undefined;
  const direct = apiCities.find((c) => c.id === draftCityId);
  if (direct) return direct.id;
  const slug = CAMEROON_CITIES.find((c) => c.id === draftCityId);
  if (!slug) return draftCityId;
  const target = slug.name.toLowerCase();
  const byName = apiCities.find(
    (c) => referentialCityLabel(c).toLowerCase() === target,
  );
  return byName?.id ?? draftCityId;
}