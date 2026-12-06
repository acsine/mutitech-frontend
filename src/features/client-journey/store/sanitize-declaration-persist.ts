import type { DeclarationDraft } from "@/features/client-journey/schemas/declaration.schema";
const DOUALA_CENTER = { latitude: 4.0511, longitude: 9.7679 };
const MAX_STEP = 3;

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function sanitizeDraft(raw: unknown): Partial<DeclarationDraft> {
  const base: Partial<DeclarationDraft> = {
    assignmentMode: "platform",
    urgency: "normal",
    latitude: DOUALA_CENTER.latitude,
    longitude: DOUALA_CENTER.longitude,
    photoFileIds: [],
  };
  if (!raw || typeof raw !== "object") {
    return base;
  }
  const record = raw as Record<string, unknown>;

  const lat = toFiniteNumber(record.latitude);
  const lng = toFiniteNumber(record.longitude);
  const latitude =
    lat !== null && lat >= -90 && lat <= 90 ? lat : DOUALA_CENTER.latitude;
  const longitude =
    lng !== null && lng >= -180 && lng <= 180 ? lng : DOUALA_CENTER.longitude;

  const assignmentMode =
    record.assignmentMode === "platform" || record.assignmentMode === "choose"
      ? record.assignmentMode
      : "platform";
  const urgency =
    record.urgency === "normal" || record.urgency === "urgent"
      ? record.urgency
      : "normal";

  const specialtyId =
    typeof record.specialtyId === "string" && record.specialtyId.trim().length >= 2
      ? record.specialtyId.trim()
      : undefined;

  const photoFileIds = Array.isArray(record.photoFileIds)
    ? record.photoFileIds.filter((id): id is string => typeof id === "string")
    : [];

  return {
    ...base,
    ...(typeof record.description === "string" ? { description: record.description } : {}),
    ...(typeof record.phone === "string" ? { phone: record.phone } : {}),
    ...(typeof record.email === "string" ? { email: record.email } : {}),
    ...(typeof record.cityId === "string" ? { cityId: record.cityId } : {}),
    ...(typeof record.districtId === "string" ? { districtId: record.districtId } : {}),
    ...(typeof record.landmarkNote === "string" ? { landmarkNote: record.landmarkNote } : {}),
    ...(typeof record.turnstileToken === "string"
      ? { turnstileToken: record.turnstileToken }
      : {}),
    specialtyId,
    assignmentMode,
    urgency,
    latitude,
    longitude,
    photoFileIds,
  };
}

function sanitizeStep(raw: unknown): number {
  const step = toFiniteNumber(raw);
  if (step === null) return 0;
  return Math.min(Math.max(Math.floor(step), 0), MAX_STEP);
}

export type PersistedDeclarationSlice = {
  step?: unknown;
  draft?: unknown;
  idempotencyKey?: unknown;
};

/** Normalise le JSON localStorage pour éviter un crash carte / étape hors bornes. */
export function sanitizeDeclarationPersist(
  persisted: unknown,
): PersistedDeclarationSlice | null {
  if (!persisted || typeof persisted !== "object") {
    return null;
  }
  const record = persisted as PersistedDeclarationSlice;
  const idempotencyKey =
    typeof record.idempotencyKey === "string" && record.idempotencyKey.length > 0
      ? record.idempotencyKey
      : null;
  return {
    step: sanitizeStep(record.step),
    draft: sanitizeDraft(record.draft),
    idempotencyKey,
  };
}

export { DOUALA_CENTER as declarationDefaultCenter, MAX_STEP as declarationMaxStep };