import { NextResponse } from "next/server";

/** Vérification Sentry côté serveur Next (dev uniquement). */
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse(null, { status: 404 });
  }
  throw new Error(`Sentry test error ${Date.now()}`);
}