import { describe, expect, it } from "vitest";
import {
  filterItemsByQuery,
  toBackendSearchParam,
} from "@/lib/hooks/use-hybrid-backend-search";

describe("toBackendSearchParam", () => {
  it("retourne undefined si moins de 2 caractères", () => {
    expect(toBackendSearchParam("d")).toBeUndefined();
    expect(toBackendSearchParam("  ")).toBeUndefined();
  });

  it("retourne le préfixe de 2 caractères", () => {
    expect(toBackendSearchParam("douala")).toBe("do");
    expect(toBackendSearchParam("  Ya")).toBe("Ya");
  });
});

describe("filterItemsByQuery", () => {
  const items = [
    { value: "1", label: "Douala" },
    { value: "2", label: "Yaoundé" },
  ];

  it("renvoie tout si requête trop courte", () => {
    expect(filterItemsByQuery(items, "d")).toHaveLength(2);
  });

  it("filtre sans tenir compte des accents", () => {
    expect(filterItemsByQuery(items, "yaou")).toHaveLength(1);
    expect(filterItemsByQuery(items, "yaou")[0]?.value).toBe("2");
  });
});