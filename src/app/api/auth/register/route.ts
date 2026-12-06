import { NextResponse } from "next/server";
import { z } from "zod";
import { serverEnv } from "@/lib/env";
import { parseFastApiDetail } from "@/lib/api/problem";
import type { components } from "@/lib/api/schema";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  display_name: z.string().min(2).max(100),
  role: z.enum(["client", "technician"]),
  city: z.string().min(1),
  district: z.string().min(2),
  captcha_token: z.string().min(1),
});

type RegisterResponse = components["schemas"]["RegisterResponse"];

/** BFF inscription — proxy vers l'API auth sans exposer de secret. */
export async function POST(request: Request): Promise<NextResponse> {
  const json: unknown = await request.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Données d'inscription invalides." },
      { status: 400 },
    );
  }

  const upstream = await fetch(`${serverEnv.API_BASE_URL}/api/v1/auth/register`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...parsed.data,
      locale: "fr",
      consents: [
        { type: "terms", version: "2025-01", granted: true },
        { type: "privacy", version: "2025-01", granted: true },
      ],
    }),
  });

  if (!upstream.ok) {
    const err = await parseFastApiDetail(upstream);
    return NextResponse.json(
      { message: err.message, code: err.code },
      { status: upstream.status },
    );
  }

  const data = (await upstream.json()) as RegisterResponse;
  return NextResponse.json(data, { status: 201 });
}
