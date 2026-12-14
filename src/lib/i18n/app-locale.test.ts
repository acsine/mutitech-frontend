import { describe, expect, it } from "vitest";
import { normalizeAppLocale, resolveAuthNavigationLocale } from "@/lib/i18n/app-locale";

describe("app-locale", () => {
  it("normalise fr et en", () => {
    expect(normalizeAppLocale("en-US")).toBe("en");
    expect(normalizeAppLocale("fr")).toBe("fr");
    expect(normalizeAppLocale(undefined)).toBe("fr");
  });

  it("privilégie la locale compte après auth", () => {
    expect(resolveAuthNavigationLocale("en", "fr")).toBe("en");
    expect(resolveAuthNavigationLocale(null, "en")).toBe("en");
  });
});