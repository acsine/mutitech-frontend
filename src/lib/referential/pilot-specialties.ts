/** Spécialités pilotes CDC — repli si le référentiel admin est inaccessible. */
export const PILOT_SPECIALTIES = [
  { id: "electricite", code: "electricite", label: "Électricité" },
  { id: "plomberie", code: "plomberie", label: "Plomberie" },
  { id: "froid-clim", code: "froid-clim", label: "Froid et climatisation" },
  { id: "electromenager", code: "electromenager", label: "Électroménager" },
  { id: "informatique", code: "informatique", label: "Informatique" },
  { id: "telephonie", code: "telephonie", label: "Téléphonie" },
  { id: "mecanique", code: "mecanique", label: "Mécanique" },
] as const;
