import type { ChatMessage } from "@/features/chat/api/parse";

/** Fusionne des messages sans doublon, ordre chronologique stable. */
export function mergeMessagesChronologically(
  existing: ChatMessage[],
  incoming: ChatMessage[],
): ChatMessage[] {
  const byId = new Map<string, ChatMessage>();
  for (const msg of [...existing, ...incoming]) {
    byId.set(msg.id, msg);
  }
  return [...byId.values()].sort((a, b) => {
    const t = a.created_at.localeCompare(b.created_at);
    if (t !== 0) return t;
    return a.id.localeCompare(b.id);
  });
}
