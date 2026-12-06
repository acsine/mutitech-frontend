import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env";
import { REFRESH_COOKIE } from "@/lib/auth/cookies";
import { parseFastApiDetail } from "@/lib/api/problem";

/** BFF : révocation de toutes les sessions de l'utilisateur connecté. */
export async function POST(): Promise<NextResponse> {
  const jar = await cookies();
  const refresh = jar.get(REFRESH_COOKIE)?.value;
  if (!refresh) {
    return NextResponse.json({ message: "Session expirée." }, { status: 401 });
  }

  const refreshRes = await fetch(`${serverEnv.API_BASE_URL}/api/v1/auth/refresh`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refresh_token: refresh }),
  });
  if (!refreshRes.ok) {
    const response = NextResponse.json(
      { message: "Session expirée." },
      { status: 401 },
    );
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }
  const { access_token } = (await refreshRes.json()) as { access_token: string };

  const upstream = await fetch(`${serverEnv.API_BASE_URL}/api/v1/auth/logout-all`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${access_token}`,
    },
  });

  if (!upstream.ok) {
    const err = await parseFastApiDetail(upstream);
    return NextResponse.json({ message: err.message }, { status: upstream.status });
  }

  const response = new NextResponse(null, { status: 204 });
  response.cookies.delete(REFRESH_COOKIE);
  return response;
}
