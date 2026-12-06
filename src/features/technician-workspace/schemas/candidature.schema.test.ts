import { describe, expect, it } from "vitest";
import {
  candidatureConsentSchema,
  candidatureDocumentsSchema,
  candidatureIdentitySchema,
  candidatureZoneSchema,
} from "./candidature.schema";

describe("candidatureIdentitySchema", () => {
  it("exige photo et ville", () => {
    const result = candidatureIdentitySchema.safeParse({
      displayName: "Jean",
      photoFileId: "",
      cityId: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("candidatureZoneSchema", () => {
  it("n’accepte que les rayons autorisés", () => {
    expect(
      candidatureZoneSchema.safeParse({
        latitude: 3.8,
        longitude: 11.5,
        radiusKm: 15,
      }).success,
    ).toBe(false);
    expect(
      candidatureZoneSchema.safeParse({
        latitude: 3.8,
        longitude: 11.5,
        radiusKm: 10,
      }).success,
    ).toBe(true);
  });
});

describe("candidatureDocumentsSchema", () => {
  it("exige une pièce d’identité", () => {
    expect(candidatureDocumentsSchema.safeParse({ identityFileIds: [] }).success).toBe(
      false,
    );
  });
});

describe("candidatureConsentSchema", () => {
  it("exige les consentements explicites", () => {
    expect(
      candidatureConsentSchema.safeParse({
        termsAccepted: false,
        privacyAccepted: true,
      }).success,
    ).toBe(false);
  });
});
