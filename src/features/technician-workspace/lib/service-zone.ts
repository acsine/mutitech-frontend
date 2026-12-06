/** Bornes alignées sur le backend (`technicians.constants`). */

export const SERVICE_ZONE_RADIUS_KM_MIN = 1;
export const SERVICE_ZONE_RADIUS_KM_MAX = 50;

export function clampServiceZoneRadiusKm(value: number): number {
  const rounded = Math.round(value);
  return Math.min(
    SERVICE_ZONE_RADIUS_KM_MAX,
    Math.max(SERVICE_ZONE_RADIUS_KM_MIN, Number.isFinite(rounded) ? rounded : 10),
  );
}

export function parseCoordinateInput(raw: string): number | null {
  const normalized = raw.trim().replace(",", ".");
  if (!normalized) return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}