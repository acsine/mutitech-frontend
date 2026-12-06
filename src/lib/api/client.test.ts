import { describe, expect, it } from "vitest";
import { parseApiProblem } from "@/lib/api/problem";

describe("parseApiProblem", () => {
  it("extrait le message français du problem+json", async () => {
    const response = new Response(
      JSON.stringify({
        status: 422,
        code: "VALIDATION_ERROR",
        message: "Adresse e-mail déjà utilisée.",
        request_id: "req-1",
      }),
      { status: 422, headers: { "Content-Type": "application/json" } },
    );
    const error = await parseApiProblem(response);
    expect(error.message).toBe("Adresse e-mail déjà utilisée.");
    expect(error.code).toBe("VALIDATION_ERROR");
    expect(error.requestId).toBe("req-1");
  });
});
