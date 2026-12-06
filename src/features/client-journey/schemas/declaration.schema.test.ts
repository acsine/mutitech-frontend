import { describe, expect, it } from "vitest";
import { declarationDraftSchema, resolveDeclarationContact } from "./declaration.schema";

describe("declarationDraftSchema", () => {
  it("rejette une description trop courte", () => {
    const result = declarationDraftSchema.safeParse({
      specialtyId: "electricite",
      assignmentMode: "platform",
      description: "court",
      photoFileIds: [],
      latitude: 4.05,
      longitude: 9.7,
      phone: "+237 670 00 00 00",
      email: "",
      urgency: "normal",
      turnstileToken: "dev",
    });
    expect(result.success).toBe(false);
  });

  it("normalise le téléphone camerounais à 9 chiffres", () => {
    const result = declarationDraftSchema.safeParse({
      specialtyId: "electricite",
      assignmentMode: "platform",
      description: "Panne test longue description.",
      photoFileIds: [],
      latitude: 4.05,
      longitude: 9.7,
      phone: "677889063",
      email: "",
      urgency: "normal",
      turnstileToken: "dev",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe("+237677889063");
    }
  });

  it("priorise le téléphone du brouillon puis la session locale", () => {
    const resolved = resolveDeclarationContact({
      sessionEmail: "client@example.com",
      draftPhone: "+237 677 88 90 63",
      pendingPhone: "+237600000000",
      storedPhone: "+237611111111",
    });
    expect(resolved.phone).toBe("+237 677 88 90 63");
    expect(resolved.email).toBe("client@example.com");
  });

  it("rejette un e-mail invalide", () => {
    const result = declarationDraftSchema.safeParse({
      specialtyId: "electricite",
      assignmentMode: "platform",
      description: "Panne test longue description.",
      photoFileIds: [],
      latitude: 4.05,
      longitude: 9.7,
      phone: "+237 677 88 90 63",
      email: "pas-un-mail",
      urgency: "normal",
      turnstileToken: "dev",
    });
    expect(result.success).toBe(false);
  });
});
