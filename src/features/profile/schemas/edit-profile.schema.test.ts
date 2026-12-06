import { describe, expect, it } from "vitest";
import { editProfileSchema } from "./edit-profile.schema";

describe("editProfileSchema", () => {
  it("rejette un nom trop court", () => {
    const result = editProfileSchema.safeParse({
      displayName: "a",
      city: "Yaoundé",
      neighborhood: "Bastos",
      landmark: "",
      locale: "fr",
    });
    expect(result.success).toBe(false);
  });

  it("accepte un profil valide", () => {
    const result = editProfileSchema.safeParse({
      displayName: "Marie Dupont",
      city: "Douala (Littoral)",
      neighborhood: "Akwa",
      landmark: "Rue des Palmiers",
      locale: "fr",
    });
    expect(result.success).toBe(true);
  });
});
