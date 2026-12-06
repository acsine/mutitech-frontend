import { z } from "zod";

/** Erreur RFC 7807 étendue renvoyée par le backend MULTI-TECH. */
const problemSchema = z.object({
  type: z.string().optional(),
  title: z.string().optional(),
  status: z.number().optional(),
  detail: z.string().optional(),
  instance: z.string().optional(),
  code: z.string().optional(),
  message: z.string().optional(),
  request_id: z.string().optional(),
});

export type ApiProblem = z.infer<typeof problemSchema>;

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId?: string;
  readonly retryAfterSeconds?: number;

  constructor(
    status: number,
    code: string,
    message: string,
    requestId?: string,
    retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/** Normalise une réponse d'erreur JSON en message utilisateur français. */
export async function parseApiProblem(response: Response): Promise<ApiClientError> {
  const status = response.status;
  const retryHeader = response.headers.get("Retry-After");
  const retryAfterSeconds = retryHeader ? Number.parseInt(retryHeader, 10) : undefined;
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    return new ApiClientError(
      status,
      "NETWORK_ERROR",
      "Réponse du serveur illisible.",
      undefined,
      retryAfterSeconds,
    );
  }
  const parsed = problemSchema.safeParse(payload);
  const code = parsed.success ? (parsed.data.code ?? "API_ERROR") : "API_ERROR";
  const message = parsed.success
    ? (parsed.data.message ??
      parsed.data.detail ??
      parsed.data.title ??
      "Une erreur est survenue.")
    : "Une erreur est survenue.";
  const requestId = parsed.success ? parsed.data.request_id : undefined;
  return new ApiClientError(status, code, message, requestId, retryAfterSeconds);
}

/** Lit une erreur JSON `{ detail }` renvoyée par FastAPI (hors problem+json). */
export async function parseFastApiDetail(response: Response): Promise<ApiClientError> {
  const retryHeader = response.headers.get("Retry-After");
  const retryAfterSeconds = retryHeader ? Number.parseInt(retryHeader, 10) : undefined;
  let message = "Une erreur est survenue.";
  try {
    const payload = (await response.json()) as { detail?: string | { msg?: string }[] };
    if (typeof payload.detail === "string") {
      message = payload.detail;
    } else if (Array.isArray(payload.detail) && payload.detail[0]?.msg) {
      message = payload.detail[0].msg;
    }
  } catch {
    /* conserve le message par défaut */
  }
  return new ApiClientError(
    response.status,
    "API_ERROR",
    message,
    undefined,
    Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : undefined,
  );
}
