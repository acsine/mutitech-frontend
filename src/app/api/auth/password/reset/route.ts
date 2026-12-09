import { NextResponse } from "next/server";
import { z } from "zod";
import { serverEnv } from "@/lib/env";
import { parseApiProblem, parseFastApiDetail } from "@/lib/api/problem";

const bodySchema = z.object({
  email: z.string().email(),
  reset_token: z.string().min(10),
  new_password: z.string().min(8),
});

/** BFF réinitialisation mot de passe après OTP. */
export async function POST(request: Request): Promise<NextResponse> {
  const json: unknown = await request.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Données invalides." }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${serverEnv.API_BASE_URL}/api/v1/auth/password/reset`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        reset_token: parsed.data.reset_token,
        new_password: parsed.data.new_password,
      }),
    });
  } catch {
    return NextResponse.json(
      {
        message:
          "Impossible de joindre le serveur d'authentification. Vérifiez API_BASE_URL sur Vercel (URL Render, pas l'URL du front).",
      },
      { status: 502 },
    );
  }

  if (!upstream.ok) {
    const contentType = upstream.headers.get("Content-Type") ?? "";
    if (!contentType.includes("json") && upstream.status === 404) {
      return NextResponse.json(
        {
          message:
            "Route API introuvable : API_BASE_URL doit pointer vers le backend FastAPI (ex. backend-multitech.onrender.com), pas vers ce site Vercel.",
          code: "BFF_UPSTREAM_MISCONFIGURED",
        },
        { status: 502 },
      );
    }
    const err = contentType.includes("json")
      ? await parseApiProblem(upstream)
      : await parseFastApiDetail(upstream);
    const message =
      upstream.status === 400 && err.message.includes("Compte introuvable")
        ? err.message
        : upstream.status === 404
          ? "Compte introuvable pour ce jeton. Recommencez depuis « Mot de passe oublié » et validez un nouveau code."
          : err.message;
    return NextResponse.json(
      { message, code: err.code },
      { status: upstream.status },
    );
  }

  return new NextResponse(null, { status: 204 });
}