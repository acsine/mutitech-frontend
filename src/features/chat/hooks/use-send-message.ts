"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { chatKeys } from "@/features/chat/api/keys";
import { parseMessage } from "@/features/chat/api/parse";
import { createIdempotencyKey } from "@/lib/idempotency";

type SendPayload = {
  conversationId: string;
  kind: "text" | "image";
  bodyText?: string;
  fileId?: string;
};

export function useSendMessageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ conversationId, kind, bodyText, fileId }: SendPayload) => {
      const data = await apiFetch<unknown>(
        `/api/v1/chat/conversations/${conversationId}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          idempotencyKey: createIdempotencyKey("chat"),
          body: JSON.stringify({
            kind,
            body_text: bodyText ?? null,
            file_id: fileId ?? null,
          }),
        },
      );
      return parseMessage(data);
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: chatKeys.messages(vars.conversationId) });
    },
  });
}
