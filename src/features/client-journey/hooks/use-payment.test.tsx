import { describe, expect, it } from "vitest";
import { parsePayment } from "@/features/client-journey/api/parse";

describe("parsePayment", () => {
  it("valide la réponse paiement OpenAPI", () => {
    const row = parsePayment({
      id: "pay-1",
      mission_id: "m1",
      request_id: "r1",
      amount_xaf: 10000,
      commission_xaf: 1000,
      net_xaf: 9000,
      refunded_xaf: 0,
      mode: "secured",
      status: "awaiting_provider",
      provider: "fake",
      provider_reference: "ref-1",
      dispute_frozen: false,
      hold_release_at: null,
      created_at: new Date().toISOString(),
      confirmed_at: null,
      released_at: null,
    });
    expect(row.status).toBe("awaiting_provider");
  });
});
