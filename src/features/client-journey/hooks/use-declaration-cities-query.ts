"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { parseCities } from "@/features/profile/api/parse";
import { CAMEROON_CITIES } from "@/lib/referential/cameroon-cities";
import type { CityOption } from "@/features/profile/schemas/city-option.schema";

const fallbackOptions: CityOption[] = CAMEROON_CITIES.map((city) => ({
  id: city.id,
  name: city.name,
  active: true,
}));

function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Associe une ville rapportée (nom) à l’identifiant du référentiel affiché dans le select. */
export function matchCityOptionId(
  nearestName: string,
  options: readonly CityOption[],
): string {
  const target = normalizeName(nearestName);
  const hit = options.find((o) => normalizeName(o.name) === target);
  return hit?.id ?? options.find((o) => normalizeName(o.name).includes(target))?.id ?? "";
}

/** Coordonnées WGS84 pour centrer la carte quand l’utilisateur choisit une ville dans la liste. */
export function lookupCityCoordinates(
  cityId: string,
  options: readonly CityOption[],
): { latitude: number; longitude: number } | null {
  const bySlug = CAMEROON_CITIES.find((c) => c.id === cityId);
  if (bySlug) {
    return { latitude: bySlug.latitude, longitude: bySlug.longitude };
  }
  const option = options.find((o) => o.id === cityId);
  if (!option) return null;
  const ref = CAMEROON_CITIES.find(
    (c) => normalizeName(c.name) === normalizeName(option.name),
  );
  if (!ref) return null;
  return { latitude: ref.latitude, longitude: ref.longitude };
}

/**
 * Villes pour la déclaration invitée : catalogue admin si disponible, sinon liste Cameroun.
 */
export function useDeclarationCitiesQuery() {
  return useQuery({
    queryKey: ["client-journey", "declaration-cities"],
    staleTime: 10 * 60_000,
    queryFn: async () => {
      try {
        const data = await apiFetch<unknown>("/api/v1/admin/cities?limit=100", {
          method: "GET",
        });
        try {
          const parsed = parseCities(data).filter((c) => c.active !== false);
          if (parsed.length > 0) {
            return parsed.sort((a, b) => a.name.localeCompare(b.name, "fr"));
          }
        } catch {
          /* Réponse invalide : repli sur le référentiel statique. */
        }
        return fallbackOptions;
      } catch {
        return fallbackOptions;
      }
    },
  });
}
