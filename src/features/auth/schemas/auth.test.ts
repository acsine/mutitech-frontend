import { describe, expect, it } from "vitest";
import {
  loginSchema,
  registerClientSchema,
  registerTechnicianSchema,
  otpSchema,
} from "./auth";

describe("schémas auth", () => {
  it("valide la connexion", () => {
    const parsed = loginSchema.safeParse({
      email: "client@gmail.com",
      password: "Str0ngPass!",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejette un OTP incomplet", () => {
    const parsed = otpSchema.safeParse({ code: "123" });
    expect(parsed.success).toBe(false);
  });

  it("exige au moins une spécialité pour l'inscription technicien", () => {
    const parsed = registerTechnicianSchema.safeParse({
      display_name: "Jean Tech",
      email: "tech@gmail.com",
      phone: "+237 650 00 00 01",
      city: "douala",
      district: "Akwa",
      password: "Str0ngPass!",
      confirmPassword: "Str0ngPass!",
      terms: true,
      privacy: true,
      specialtyIds: [],
      yearsExperience: 3,
      radiusKm: 15,
      latitude: 4.0511,
      longitude: 9.7679,
    });
    expect(parsed.success).toBe(false);
  });

  it("exige les consentements à l'inscription", () => {
    const parsed = registerClientSchema.safeParse({
      display_name: "Ada",
      email: "ada@gmail.com",
      phone: "+237 650 00 00 00",
      city: "douala",
      district: "Akwa",
      password: "Str0ngPass!",
      confirmPassword: "Str0ngPass!",
      terms: false,
      privacy: true,
    });
    expect(parsed.success).toBe(false);
  });
});
