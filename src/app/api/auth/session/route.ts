import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { REFRESH_COOKIE } from "@/lib/auth/cookies";

/**
 * Indique si un cookie refresh est présent — sans appeler le backend.
 * Permet d’éviter un POST /refresh inutile pour les visiteurs non connectés.
 */
export async function GET(): Promise<NextResponse> {
  const jar = await cookies();
  const hasSession = Boolean(jar.get(REFRESH_COOKIE)?.value);
  return NextResponse.json({ has_session: hasSession });
}
