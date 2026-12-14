import { apiFetch } from "@/lib/api/client";
import { presignUploadFile } from "@/lib/files/presign-upload";
import { prepareFileForUpload } from "@/lib/files/prepare-upload";
import { resolveCandidatureCityId } from "@/features/auth/lib/resolve-candidature-city-id";
import { useAuthFlowStore } from "@/features/auth/store/auth-flow";
import { useCandidatureDraftStore } from "@/features/technician-workspace/store/candidature-draft";
import { clampServiceZoneRadiusKm } from "@/features/technician-workspace/lib/service-zone";

type CityOption = { id: string; name?: string; label?: string };

export type TechnicianRegistrationSyncOutcome =
  | { kind: "no_files" }
  | { kind: "success" }
  | { kind: "partial"; message: string };

/**
 * Après vérification e-mail : pousse brouillon + pièces vers l’API puis soumet la candidature.
 */
export async function syncTechnicianRegistrationAfterVerify(
  cities: CityOption[],
): Promise<TechnicianRegistrationSyncOutcome> {
  const files = useAuthFlowStore.getState().technicianRegistrationFiles;
  if (!files.photo || !files.identityFront || !files.identityBack) {
    return { kind: "no_files" };
  }

  // Profil brouillon (créé côté auth à la vérification e-mail) — sans effet si déjà là.
  await apiFetch<unknown>("/api/v1/me/technician");

  const draft = useCandidatureDraftStore.getState();
  const cityId =
    resolveCandidatureCityId(draft.identity.cityId ?? "", cities) ??
    draft.identity.cityId ??
    "";

  const photoPrepared = await prepareFileForUpload(files.photo, "profile_photo");
  const photoFileId = await presignUploadFile(
    photoPrepared.blob,
    photoPrepared.contentType,
    photoPrepared.filename,
    "profile_photo",
  );

  const frontPrepared = await prepareFileForUpload(files.identityFront, "identity");
  const frontFileId = await presignUploadFile(
    frontPrepared.blob,
    frontPrepared.contentType,
    frontPrepared.filename,
    "identity",
  );

  const backPrepared = await prepareFileForUpload(files.identityBack, "identity");
  const backFileId = await presignUploadFile(
    backPrepared.blob,
    backPrepared.contentType,
    backPrepared.filename,
    "identity",
  );

  await apiFetch<unknown>("/api/v1/me/technician", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      display_name: draft.identity.displayName,
      bio: draft.identity.bio ?? null,
      photo_file_id: photoFileId.fileId,
      city_id: cityId || null,
      years_experience: draft.skills.yearsExperience ?? 0,
    }),
  });

  const radiusKm = clampServiceZoneRadiusKm(draft.zone.radiusKm ?? 10);
  await apiFetch<unknown>("/api/v1/me/technician/zones", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify([
      {
        mode: "radius",
        latitude: draft.zone.latitude,
        longitude: draft.zone.longitude,
        radius_km: radiusKm,
      },
    ]),
  });

  const specialtyIds = draft.skills.specialtyIds ?? [];
  if (specialtyIds.length > 0) {
    await apiFetch<unknown>("/api/v1/me/technician/specialties", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        specialtyIds.map((id) => ({ specialty_id: id, level: "standard" })),
      ),
    });
  }

  for (const fileId of [frontFileId.fileId, backFileId.fileId]) {
    await apiFetch<unknown>("/api/v1/me/technician/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file_id: fileId, doc_type: "identity" }),
    });
  }

  await apiFetch<unknown>("/api/v1/me/technician/submit", {
    method: "POST",
  });

  draft.patchIdentity({ photoFileId: photoFileId.fileId });
  draft.patchDocuments({ identityFileIds: [frontFileId.fileId, backFileId.fileId] });
  useAuthFlowStore.getState().clearTechnicianRegistrationFiles();
  return { kind: "success" };
}