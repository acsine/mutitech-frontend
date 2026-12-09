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

  it("parse due/paid/remaining, mode test et historique des versements", () => {
    const row = parsePayment({
      id: "pay-2",
      mission_id: "m2",
      request_id: "r2",
      amount_xaf: 10000,
      due_xaf: 10000,
      paid_xaf: 4000,
      remaining_xaf: 6000,
      min_charge_xaf: 2,
      provider_charged_xaf: 100,
      test_mode: true,
      commission_xaf: 1000,
      net_xaf: 9000,
      refunded_xaf: 0,
      mode: "secured",
      status: "held",
      provider: "saspay",
      provider_reference: "ref-2",
      dispute_frozen: false,
      hold_release_at: null,
      charges: [
        {
          id: "chg-1",
          requested_xaf: 4000,
          provider_amount_xaf: 100,
          booked_xaf: 4000,
          commission_xaf: 400,
          net_xaf: 3600,
          status: "held",
          provider_reference: "sas-1",
          test_mode: true,
          created_at: new Date().toISOString(),
          confirmed_at: new Date().toISOString(),
        },
      ],
      created_at: new Date().toISOString(),
      confirmed_at: new Date().toISOString(),
      released_at: null,
    });
    expect(row.remaining_xaf).toBe(6000);
    expect(row.test_mode).toBe(true);
    expect(row.charges ?? []).toHaveLength(1);
    expect(row.charges?.[0]?.booked_xaf).toBe(4000);
  });
});
