import { describe, expect, it } from "vitest";
import { loginSchema, registerClientSchema, otpSchema } from "./auth";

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

  it("exige les consentements à l'inscription", () => {
    const parsed = registerClientSchema.safeParse({
      display_name: "Ada",
      email: "ada@gmail.com",
      phone: "+237650000000",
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
