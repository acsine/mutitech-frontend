import { describe, expect, it } from "vitest";
import { sanitizeAuthReturnPath } from "@/features/auth/lib/post-auth-redirect";

describe("sanitizeAuthReturnPath", () => {
  it("accepte declare et refuse les URLs externes", () => {
    expect(sanitizeAuthReturnPath("/declarer?specialty=plomberie")).toBe(
      "/declarer?specialty=plomberie",
    );
    expect(sanitizeAuthReturnPath("//evil.example")).toBeNull();
    expect(sanitizeAuthReturnPath("https://evil.example")).toBeNull();
  });

  it("accepte un préfixe de locale dans next", () => {
    expect(sanitizeAuthReturnPath("/fr/demandes")).toBe("/fr/demandes");
    expect(sanitizeAuthReturnPath("/en/declarer")).toBe("/en/declarer");
  });
});