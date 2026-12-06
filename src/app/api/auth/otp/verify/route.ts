import { NextResponse } from "next/server";
import { z } from "zod";
import { serverEnv } from "@/lib/env";
import { REFRESH_COOKIE, refreshCookieOptions } from "@/lib/auth/cookies";
import { parseApiProblem, parseFastApiDetail } from "@/lib/api/problem";
import type { components } from "@/lib/api/schema";

const bodySchema = z.object({
  email: z.string().email(),
  purpose: z.enum(["verify_email", "login", "password_reset"]),
  code: z.string().regex(/^\d{6}$/),
  device: z
    .object({
      device_id: z.string(),
      platform: z.string(),
      app_version: z.string(),
      label: z.string(),
    })
    .optional(),
});

type OtpVerifyResponse = components["schemas"]["OtpVerifyResponse"];

/** BFF validation OTP — dépose le refresh si session ouverte. */
export async function POST(request: Request): Promise<NextResponse> {
  const json: unknown = await request.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Code invalide." }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${serverEnv.API_BASE_URL}/api/v1/auth/otp/verify`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...parsed.data,
        device: parsed.data.device,
      }),
    });
  } catch {
    return NextResponse.json(
      { message: "Impossible de joindre le serveur d'authentification." },
      { status: 502 },
    );
  }

  if (!upstream.ok) {
    const contentType = upstream.headers.get("Content-Type") ?? "";
    const err = contentType.includes("json")
      ? await parseApiProblem(upstream)
      : await parseFastApiDetail(upstream);
    const message =
      upstream.status >= 500 && err.code === "API_ERROR"
        ? "Erreur interne du serveur d'authentification. Redémarrez l'API (docker compose up -d api) puis redemandez un nouveau code."
        : err.message;
    return NextResponse.json(
      {
        message,
        code: err.code,
        retry_after_seconds: err.retryAfterSeconds,
      },
      { status: upstream.status },
    );
  }

  const data = (await upstream.json()) as OtpVerifyResponse;
  const secure = serverEnv.NODE_ENV === "production";

  if (data.access_token && data.refresh_token && data.user) {
    const response = NextResponse.json({
      access_token: data.access_token,
      expires_in: data.expires_in,
      user: data.user,
      reset_token: data.reset_token ?? undefined,
    });
    response.cookies.set(
      REFRESH_COOKIE,
      data.refresh_token,
      refreshCookieOptions(secure),
    );
    return response;
  }

  return NextResponse.json({
    reset_token: data.reset_token ?? undefined,
  });
}
