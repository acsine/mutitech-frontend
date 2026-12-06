import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ChatRealtimeClient,
  type ChatTransportMode,
} from "@/features/chat/lib/chat-realtime";
import type { ChatMessage } from "@/features/chat/api/parse";

class MockWebSocket {
  static OPEN = 1;
  readyState = MockWebSocket.OPEN;
  onopen: (() => void) | null = null;
  onclose: (() => void) | null = null;
  onmessage: ((ev: { data: string }) => void) | null = null;
  send = vi.fn();
  close = vi.fn();
  constructor(public url: string) {
    queueMicrotask(() => this.onopen?.());
  }
}

function sample(id: string): ChatMessage {
  return {
    id,
    conversation_id: "conv",
    sender_user_id: "u2",
    kind: "text",
    body_text: "ping",
    file_id: null,
    created_at: "2026-01-01T12:00:00Z",
  };
}

describe("ChatRealtimeClient", () => {
  const originalWs = globalThis.WebSocket;

  beforeEach(() => {
    vi.stubGlobal("WebSocket", MockWebSocket as unknown as typeof WebSocket);
  });

  afterEach(() => {
    vi.stubGlobal("WebSocket", originalWs);
    vi.useRealTimers();
  });

  it("bascule en mode polling lorsque le jeton WebSocket échoue", async () => {
    const modes: ChatTransportMode[] = [];
    const client = new ChatRealtimeClient({
      conversationId: "conv",
      wsBaseUrl: "ws://localhost:8010",
      issueWsToken: async () => {
        throw new Error("no token");
      },
      pollAfter: async () => [],
      onMessage: vi.fn(),
      onRead: vi.fn(),
      onModeChange: (mode) => modes.push(mode),
      pollIntervalMs: 50,
      maxReconnectAttempts: 0,
    });
    client.start();
    await vi.waitFor(() => expect(modes).toContain("polling"));
    client.stop();
  });

  it("réplique les messages via pollAfter", async () => {
    vi.useFakeTimers();
    const received: string[] = [];
    const client = new ChatRealtimeClient({
      conversationId: "conv",
      wsBaseUrl: "ws://localhost:8010",
      issueWsToken: async () => {
        throw new Error("no ws");
      },
      pollAfter: async () => [sample("p1"), sample("p2")],
      onMessage: (m) => received.push(m.id),
      onRead: vi.fn(),
      onModeChange: vi.fn(),
      pollIntervalMs: 100,
      maxReconnectAttempts: 0,
    });
    client.start();
    await vi.advanceTimersByTimeAsync(120);
    expect(received).toEqual(expect.arrayContaining(["p1", "p2"]));
    client.stop();
  });
});
