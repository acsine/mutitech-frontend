import { describe, expect, it } from "vitest";
import { sanitizeDeclarationPersist } from "@/features/client-journey/store/sanitize-declaration-persist";

describe("sanitizeDeclarationPersist", () => {
  it("borne l’étape et corrige des coordonnées invalides", () => {
    const result = sanitizeDeclarationPersist({
      step: 12,
      draft: { latitude: "bad", longitude: null, specialtyId: "nope" },
      idempotencyKey: 42,
    });
    expect(result?.step).toBe(3);
    expect(result?.draft).toMatchObject({
      latitude: 4.0511,
      longitude: 9.7679,
    });
    expect((result?.draft as { specialtyId?: string }).specialtyId).toBeUndefined();
    expect(result?.idempotencyKey).toBeNull();
  });

  it("conserve un brouillon valide", () => {
    const result = sanitizeDeclarationPersist({
      step: 2,
      draft: {
        latitude: 3.87,
        longitude: 11.52,
        specialtyId: "plomberie",
        assignmentMode: "choose",
      },
      idempotencyKey: "req-abc",
    });
    expect(result?.step).toBe(2);
    expect(result?.draft).toMatchObject({
      latitude: 3.87,
      longitude: 11.52,
      specialtyId: "plomberie",
      assignmentMode: "choose",
    });
    expect(result?.idempotencyKey).toBe("req-abc");
  });
});