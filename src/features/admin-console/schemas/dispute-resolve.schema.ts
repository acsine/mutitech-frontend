import { z } from "zod";

const paymentEffects = ["none", "release", "partial_refund", "full_refund"] as const;

export const disputeResolveSchema = z
  .object({
    decision: z.string().min(3).max(64),
    decision_reason: z
      .string()
      .min(10, "Précisez la décision (10 caractères minimum).")
      .max(4000),
    payment_effect: z.enum(paymentEffects),
    payment_refund_xaf: z.coerce.number().int().min(0).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.payment_effect === "partial_refund" &&
      (data.payment_refund_xaf === undefined || data.payment_refund_xaf <= 0)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["payment_refund_xaf"],
        message: "Indiquez le montant remboursé.",
      });
    }
  });

export type DisputeResolveValues = z.infer<typeof disputeResolveSchema>;
