import { CAMEROON_CITIES } from "@/lib/referential/cameroon-cities";
import { clampServiceZoneRadiusKm } from "@/features/technician-workspace/lib/service-zone";
import { useCandidatureDraftStore } from "@/features/technician-workspace/store/candidature-draft";
import type { RegisterTechnicianValues } from "@/features/auth/schemas/auth";

/**
 * Préremplit le brouillon candidature après inscription technicien (avant OTP).
 * Photo et CNI sont choisis à l’inscription ; l’upload API suit la vérification e-mail.
 */
export function seedTechnicianCandidatureDraft(values: RegisterTechnicianValues): void {
  const cityRef = CAMEROON_CITIES.find((c) => c.id === values.city);
  const store = useCandidatureDraftStore.getState();
  store.patchIdentity({
    displayName: values.display_name.trim(),
    bio: values.bio?.trim() ?? "",
    cityId: values.city,
  });
  store.patchZone({
    latitude: values.latitude ?? cityRef?.latitude ?? 4.0511,
    longitude: values.longitude ?? cityRef?.longitude ?? 9.7679,
    radiusKm: clampServiceZoneRadiusKm(values.radiusKm),
  });
  store.patchSkills({
    specialtyIds: values.specialtyIds,
    yearsExperience: values.yearsExperience,
  });
  store.setConsent(values.terms, values.privacy);
  store.setStep(0);
}