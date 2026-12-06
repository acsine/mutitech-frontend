import { z } from "zod";

const decisions = ["validate", "refuse", "hold", "suspend", "reactivate"] as const;

export const candidatureDecisionSchema = z.object({
  decision: z.enum(decisions, {
    errorMap: () => ({
      message: "Choisissez une décision.",
    }),
  }),
  reason: z.string().min(3, "Le motif doit comporter au moins 3 caractères."),
});

export type CandidatureDecisionValues = z.infer<typeof candidatureDecisionSchema>;
