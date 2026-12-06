import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { serverEnv } from "@/lib/env";
import { REFRESH_COOKIE } from "@/lib/auth/cookies";
import { parseFastApiDetail } from "@/lib/api/problem";

const bodySchema = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(8),
});

/** BFF changement de mot de passe (session courante). */
export async function POST(request: Request): Promise<NextResponse> {
  const jar = await cookies();
  const refresh = jar.get(REFRESH_COOKIE)?.value;
  const json: unknown = await request.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Données invalides." }, { status: 400 });
  }

  let accessToken: string | null = null;
  if (refresh) {
    const refreshRes = await fetch(`${serverEnv.API_BASE_URL}/api/v1/auth/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refresh }),
    });
    if (refreshRes.ok) {
      const refreshed = (await refreshRes.json()) as { access_token: string };
      accessToken = refreshed.access_token;
    }
  }

  if (!accessToken) {
    return NextResponse.json({ message: "Session expirée." }, { status: 401 });
  }

  const upstream = await fetch(
    `${serverEnv.API_BASE_URL}/api/v1/auth/password/change`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(parsed.data),
    },
  );

  if (!upstream.ok) {
    const err = await parseFastApiDetail(upstream);
    return NextResponse.json({ message: err.message }, { status: upstream.status });
  }

  return new NextResponse(null, { status: 204 });
}
