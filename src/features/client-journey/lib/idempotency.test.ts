import { describe, expect, it } from "vitest";
import { createIdempotencyKey } from "./idempotency";

describe("createIdempotencyKey", () => {
  it("préfixe le scope pour tracer la tentative", () => {
    const key = createIdempotencyKey("request");
    expect(key.startsWith("request-")).toBe(true);
  });
});
