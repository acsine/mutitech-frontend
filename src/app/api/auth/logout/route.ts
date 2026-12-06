import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env";
import { REFRESH_COOKIE } from "@/lib/auth/cookies";

/** BFF : révoque la session distante et efface le cookie refresh. */
export async function POST(): Promise<NextResponse> {
  const jar = await cookies();
  const refresh = jar.get(REFRESH_COOKIE)?.value;

  if (refresh) {
    await fetch(`${serverEnv.API_BASE_URL}/api/v1/auth/logout`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refresh }),
    }).catch(() => null);
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(REFRESH_COOKIE);
  return response;
}
