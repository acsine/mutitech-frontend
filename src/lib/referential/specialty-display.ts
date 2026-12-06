/** Libellés de spécialité : priorité aux données enrichies par l’API. */

export type SpecialtyRef = { id: string; label: string; code?: string };

export function resolveSpecialtyLabels(
  profile: {
    specialty_ids: string[];
    specialties?: SpecialtyRef[];
  },
  catalog?: Map<string, string>,
): SpecialtyRef[] {
  if (profile.specialties?.length) {
    return profile.specialties.map((s) => ({
      id: s.id,
      label: s.label,
      code: s.code,
    }));
  }
  return profile.specialty_ids.map((id) => ({
    id,
    label: catalog?.get(id) ?? id,
  }));
}