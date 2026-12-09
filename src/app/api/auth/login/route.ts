import { NextResponse } from "next/server";
import { z } from "zod";
import { serverEnv } from "@/lib/env";
import {
  fetchUpstream,
  UpstreamUnavailableError,
  upstreamUnavailableJson,
} from "@/lib/api/upstream-fetch";
import { refreshCookieOptions, REFRESH_COOKIE } from "@/lib/auth/cookies";
import { parseApiProblem, parseFastApiDetail } from "@/lib/api/problem";
import { buildDeviceInfo } from "@/lib/api/device";
import type { components } from "@/lib/api/schema";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  totp_code: z.string().optional(),
});

type LoginResponse = components["schemas"]["LoginResponse"];

/** BFF : dépose le refresh token en cookie httpOnly et renvoie l'access token au client. */
export async function POST(request: Request): Promise<NextResponse> {
  const json: unknown = await request.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Identifiants invalides." }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetchUpstream("/api/v1/auth/login", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...parsed.data,
        device: buildDeviceInfo(),
      }),
    });
  } catch (error) {
    if (error instanceof UpstreamUnavailableError) {
      return upstreamUnavailableJson();
    }
    throw error;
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
