import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env";
import {
  fetchUpstream,
  UpstreamUnavailableError,
  upstreamUnavailableJson,
} from "@/lib/api/upstream-fetch";
import { REFRESH_COOKIE, refreshCookieOptions } from "@/lib/auth/cookies";
import { parseApiProblem } from "@/lib/api/problem";
import { buildDeviceInfo } from "@/lib/api/device";
import type { components } from "@/lib/api/schema";

type LoginResponse = components["schemas"]["LoginResponse"];

/** BFF : rotation du refresh token via cookie httpOnly. */
export async function POST(): Promise<NextResponse> {
  const jar = await cookies();
  const refresh = jar.get(REFRESH_COOKIE)?.value;
  if (!refresh) {
    // Absence de cookie : visiteur, pas une erreur d’auth à exposer en 401.
    return new NextResponse(null, { status: 204 });
  }

  let upstream: Response;
  try {
    upstream = await fetchUpstream("/api/v1/auth/refresh", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh_token: refresh,
        device_id: buildDeviceInfo().device_id,
      }),
    });
  } catch (error) {
    if (error instanceof UpstreamUnavailableError) {
      return upstreamUnavailableJson();
    }
    throw error;
  }

  if (!upstream.ok) {
    const err = await parseApiProblem(upstream);
    const response = NextResponse.json(
      { message: err.message, code: err.code },
      { status: upstream.status },
    );
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  const data = (await upstream.json()) as LoginResponse;
  const secure = serverEnv.NODE_ENV === "production";
  const response = NextResponse.json({
    access_token: data.access_token,
    expires_in: data.expires_in,
    user: data.user,
  });
  response.cookies.set(
    REFRESH_COOKIE,
    data.refresh_token,
    refreshCookieOptions(secure),
  );
  return response;
}
