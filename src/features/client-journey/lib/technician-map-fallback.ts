/**
 * Coordonnées de repli (seed Douala) si l’API ne renvoie pas encore latitude/longitude.
 * Aligné sur backend/scripts/seed_technicians.py — positions légèrement décalées côté API ensuite.
 */
export const DEMO_TECHNICIAN_COORDS: Record<
  string,
  { latitude: number; longitude: number }
> = {
  "01a23bba-dd49-7538-ab22-20a3427231a0": { latitude: 4.0511, longitude: 9.7679 },
  "01a23bba-de2d-7509-a601-d2ee1a775a8c": { latitude: 4.048, longitude: 9.71 },
  "01a23bba-def0-74a3-b3b2-7a9956570530": { latitude: 4.062, longitude: 9.74 },
};

export function withMapCoordinates<
  T extends { user_id: string; latitude?: number | null; longitude?: number | null },
>(items: T[]): Array<T & { latitude: number; longitude: number }> {
  const out: Array<T & { latitude: number; longitude: number }> = [];
  for (const tech of items) {
    const fallback = DEMO_TECHNICIAN_COORDS[tech.user_id];
    const latitude = tech.latitude ?? fallback?.latitude;
    const longitude = tech.longitude ?? fallback?.longitude;
    if (typeof latitude === "number" && typeof longitude === "number") {
      out.push({ ...tech, latitude, longitude });
    }
  }
  return out;
}