import { describe, expect, it } from "vitest";
import { mergeMessagesChronologically } from "@/features/chat/lib/message-order";
import type { ChatMessage } from "@/features/chat/api/parse";

function msg(id: string, createdAt: string): ChatMessage {
  return {
    id,
    conversation_id: "c1",
    sender_user_id: "u1",
    kind: "text",
    body_text: "hi",
    file_id: null,
    created_at: createdAt,
  };
}

describe("mergeMessagesChronologically", () => {
  it("ordonne par date puis identifiant", () => {
    const merged = mergeMessagesChronologically(
      [msg("2", "2026-01-02T10:00:00Z"), msg("3", "2026-01-02T11:00:00Z")],
      [msg("1", "2026-01-01T09:00:00Z"), msg("2", "2026-01-02T10:00:00Z")],
    );
    expect(merged.map((m) => m.id)).toEqual(["1", "2", "3"]);
  });
});
