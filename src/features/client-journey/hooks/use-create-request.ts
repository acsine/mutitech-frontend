"use client";

import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { createIdempotencyKey } from "@/features/client-journey/lib/idempotency";

type Payload = components["schemas"]["RequestCreatePayload"];
type Response = components["schemas"]["RequestCreateResponse"];

export function useCreateRequestMutation() {
  return useMutation({
    mutationFn: async ({
      payload,
      idempotencyKey,
    }: {
      payload: Payload;
      idempotencyKey?: string;
    }) => {
      const key = idempotencyKey ?? createIdempotencyKey("request");
      return apiFetch<Response>("/api/v1/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        idempotencyKey: key,
      });
    },
  });
}
