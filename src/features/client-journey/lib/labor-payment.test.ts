import { describe, expect, it } from "vitest";
import {
  isLaborPaymentSettled,
  validateChargeAmount,
} from "@/features/client-journey/lib/labor-payment";

describe("validateChargeAmount", () => {
  it("accepte le reste dû même sous le plancher habituel", () => {
    expect(validateChargeAmount(1, 2, 1)).toBe(true);
  });

  it("refuse un acompte sous le plancher", () => {
    expect(validateChargeAmount(1, 2, 10_000)).toBe(false);
  });

  it("accepte un acompte au plancher", () => {
    expect(validateChargeAmount(2, 2, 10_000)).toBe(true);
  });

  it("refuse un montant au-dessus du reste dû", () => {
    expect(validateChargeAmount(11_000, 2, 10_000)).toBe(false);
  });

  it("refuse un montant non entier", () => {
    expect(validateChargeAmount(100.5, 2, 10_000)).toBe(false);
  });
});

describe("isLaborPaymentSettled", () => {
  it("est vrai dès le premier acompte comptabilisé", () => {
    expect(isLaborPaymentSettled({ status: "awaiting_provider", paid_xaf: 2000 })).toBe(true);
  });

  it("est faux tant qu’aucun versement n’est confirmé", () => {
    expect(isLaborPaymentSettled({ status: "draft", paid_xaf: 0 })).toBe(false);
  });
});
