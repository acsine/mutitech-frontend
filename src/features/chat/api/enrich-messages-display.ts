import { apiFetch } from "@/lib/api/client";
import type { ChatMessage } from "@/features/chat/api/parse";
import { z } from "zod";
import { messageSchema } from "@/features/chat/api/parse";

const displayBatchSchema = z.object({
  items: z.array(messageSchema),
});

/** Demande la traduction affichage pour des messages reçus en brut (WebSocket). */
export async function enrichMessagesDisplay(
  conversationId: string,
  messages: readonly ChatMessage[],
): Promise<ChatMessage[]> {
  const textIds = messages
    .filter((m) => m.kind === "text" && m.body_text)
    .map((m) => m.id);
  if (textIds.length === 0) return [...messages];

  try {
    const data = await apiFetch<unknown>(
      `/api/v1/chat/conversations/${conversationId}/messages/display`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message_ids: textIds }),
      },
    );
    const batch = displayBatchSchema.parse(data);
    const byId = new Map(batch.items.map((m) => [m.id, m]));
    return messages.map((m) => byId.get(m.id) ?? m);
  } catch {
    return [...messages];
  }
}