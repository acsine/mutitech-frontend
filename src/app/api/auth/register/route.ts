import { NextResponse } from "next/server";
import { z } from "zod";
import { parseApiProblem, parseFastApiDetail } from "@/lib/api/problem";
import {
  fetchUpstream,
  UpstreamUnavailableError,
  upstreamUnavailableJson,
} from "@/lib/api/upstream-fetch";
import type { components } from "@/lib/api/schema";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  display_name: z.string().min(2).max(100),
  role: z.enum(["client", "technician"]),
  city: z.string().min(1),
  district: z.string().min(2),
  captcha_token: z.string().min(1),
  locale: z.enum(["fr", "en"]).optional(),
});

type RegisterResponse = components["schemas"]["RegisterResponse"];

/** BFF inscription — proxy vers l'API auth sans exposer de secret. */
export async function POST(request: Request): Promise<NextResponse> {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Corps de requête invalide.", code: "INVALID_JSON" },
      { status: 400 },
    );
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Données d'inscription invalides.", code: "VALIDATION_ERROR" },
      { status: 400 },
    );
  }

  let upstream: Response;
  try {
    upstream = await fetchUpstream("/api/v1/auth/register", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...parsed.data,
        locale: parsed.data.locale ?? "fr",
        consents: [
          { type: "terms", version: "2025-01", granted: true },
          { type: "privacy", version: "2025-01", granted: true },
        ],
      }),
    });
  } catch (error) {
    if (error instanceof UpstreamUnavailableError) {
      return upstreamUnavailableJson();
    }
    return NextResponse.json(
      {
        message: "Inscription temporairement indisponible. Réessayez dans un instant.",
        code: "BFF_ERROR",
      },
      { status: 500 },
    );
  }

  if (!upstream.ok) {
    const err = upstream.headers.get("Content-Type")?.includes("problem+json")
      ? await parseApiProblem(upstream)
      : await parseFastApiDetail(upstream);
    return NextResponse.json(
      {
        message: err.message,
        code: err.code,
        request_id: err.requestId,
        retry_after_seconds: err.retryAfterSeconds,
      },
      { status: upstream.status },
    );
  }

  let data: RegisterResponse;
  try {
    data = (await upstream.json()) as RegisterResponse;
  } catch {
    return NextResponse.json(
      {
        message: "Réponse du serveur d'inscription illisible.",
        code: "INVALID_UPSTREAM_RESPONSE",
      },
      { status: 502 },
    );
  }

  return NextResponse.json(data, { status: 201 });
}