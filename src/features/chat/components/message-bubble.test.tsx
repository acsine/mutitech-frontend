import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NextIntlClientProvider } from "next-intl";
import { MessageBubble } from "@/features/chat/components/message-bubble";
import type { ChatMessage } from "@/features/chat/api/parse";

const messages = {
  Chat: {
    bubbleOutgoing: "Outgoing",
    bubbleIncoming: "Incoming",
    photoAlt: "Photo",
    photoLoading: "Loading",
    readReceipt: "Read",
    showOriginal: "Original",
    showTranslation: "Translation",
  },
};

const base: ChatMessage = {
  id: "m1",
  conversation_id: "c1",
  sender_user_id: "u1",
  kind: "text",
  body_text: "[EN] Bonjour",
  body_text_original: "Bonjour",
  translation_applied: true,
  file_id: null,
  created_at: "2025-01-01T10:00:00Z",
};

describe("MessageBubble", () => {
  it("permet d’afficher le texte original", () => {
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <MessageBubble message={base} mine={false} />
      </NextIntlClientProvider>,
    );
    expect(screen.getByText("[EN] Bonjour")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Original" }));
    expect(screen.getByText("Bonjour")).toBeInTheDocument();
  });
});