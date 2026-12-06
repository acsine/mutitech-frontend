import { NextResponse } from "next/server";
import { z } from "zod";
import { serverEnv } from "@/lib/env";
import { parseFastApiDetail } from "@/lib/api/problem";

const bodySchema = z.object({
  email: z.string().email(),
  purpose: z.enum(["verify_email", "login", "password_reset"]),
});

/** BFF demande OTP. */
export async function POST(request: Request): Promise<NextResponse> {
  const json: unknown = await request.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Requête invalide." }, { status: 400 });
  }

  const upstream = await fetch(`${serverEnv.API_BASE_URL}/api/v1/auth/otp/request`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(parsed.data),
  });

  if (!upstream.ok) {
    const err = await parseFastApiDetail(upstream);
    return NextResponse.json({ message: err.message }, { status: upstream.status });
  }

  const data = (await upstream.json()) as Record<string, unknown>;
  return NextResponse.json(data);
}
