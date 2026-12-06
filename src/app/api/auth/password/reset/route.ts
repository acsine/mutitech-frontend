import { NextResponse } from "next/server";
import { z } from "zod";
import { serverEnv } from "@/lib/env";
import { parseFastApiDetail } from "@/lib/api/problem";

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

  const upstream = await fetch(`${serverEnv.API_BASE_URL}/api/v1/auth/password/reset`, {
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

  return new NextResponse(null, { status: 204 });
}
