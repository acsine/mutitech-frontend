import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env";

/** Délai max BFF → FastAPI (évite des refresh bloqués plusieurs minutes si l’API redémarre). */
const UPSTREAM_TIMEOUT_MS = 15_000;

/** Échec réseau vers FastAPI (souvent API ou Docker arrêté en local). */
export class UpstreamUnavailableError extends Error {
  readonly code = "API_UNAVAILABLE" as const;

  constructor() {
    super(
      "Le service API est indisponible. Démarrez le backend (Docker sur le port 8010) puis réessayez.",
    );
    this.name = "UpstreamUnavailableError";
  }
}

function isFetchRefused(error: unknown): boolean {
  if (!(error instanceof TypeError)) return false;
  const cause = (error as Error & { cause?: { code?: string } }).cause;
  return cause?.code === "ECONNREFUSED" || error.message.includes("fetch failed");
}

/** Appel serveur vers FastAPI avec erreur explicite si le port est fermé. */
export async function fetchUpstream(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const base = serverEnv.API_BASE_URL.replace(/\/$/, "");
  const url = path.startsWith("http") ? path : `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const { signal: callerSignal, ...rest } = init ?? {};
  const signal = callerSignal ?? AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  try {
    return await fetch(url, { ...rest, signal });
  } catch (error) {
    if (
      isFetchRefused(error) ||
      (error instanceof DOMException && error.name === "TimeoutError")
    ) {
      throw new UpstreamUnavailableError();
    }
    throw error;
  }
}

export function upstreamUnavailableJson(): NextResponse {
  return NextResponse.json(
    {
      message:
        "Le service API est indisponible. Démarrez Docker Desktop, puis dans le dossier backend : docker compose up -d.",
      code: "API_UNAVAILABLE",
    },
    { status: 503 },
  );
}