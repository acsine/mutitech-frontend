import type { ChatMessage } from "@/features/chat/api/parse";

export type DayGroup = { dayKey: string; label: string; messages: ChatMessage[] };

/** Regroupe les messages par jour civil (fuseau local utilisateur). */
export function groupMessagesByDay(
  messages: ChatMessage[],
  labelFor: (date: Date) => string,
): DayGroup[] {
  const groups = new Map<string, ChatMessage[]>();
  for (const msg of messages) {
    const date = new Date(msg.created_at);
    const dayKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    const bucket = groups.get(dayKey) ?? [];
    bucket.push(msg);
    groups.set(dayKey, bucket);
  }
  return [...groups.entries()].map(([dayKey, bucket]) => {
    const label = labelFor(new Date(bucket[0]?.created_at ?? Date.now()));
    return { dayKey, label, messages: bucket };
  });
}
