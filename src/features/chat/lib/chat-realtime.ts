import type { ChatMessage } from "@/features/chat/api/parse";

export type ChatTransportMode = "websocket" | "polling";

export type ChatReadEvent = {
  user_id: string;
  message_id: string;
  read_at: string;
};

type WsEnvelope =
  | { type: "message"; message: ChatMessage }
  | { type: "read"; user_id: string; message_id: string; read_at: string }
  | { type: "ack"; message: ChatMessage }
  | { type: "pong" }
  | { type: "error"; detail?: string };

export type ChatRealtimeOptions = {
  conversationId: string;
  wsBaseUrl: string;
  issueWsToken: () => Promise<string>;
  /** Repli HTTP : le hook gère le curseur `after` côté API. */
  pollAfter: () => Promise<ChatMessage[]>;
  onMessage: (message: ChatMessage) => void;
  onRead: (event: ChatReadEvent) => void;
  onModeChange: (mode: ChatTransportMode) => void;
  pollIntervalMs?: number;
  maxReconnectAttempts?: number;
};

/** Canal temps réel : WebSocket avec repli par interrogation et reconnexion progressive. */
export class ChatRealtimeClient {
  private ws: WebSocket | null = null;
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private stopped = false;
  private reconnectAttempt = 0;
  private readonly opts: ChatRealtimeOptions;

  constructor(opts: ChatRealtimeOptions) {
    this.opts = opts;
  }

  get mode(): ChatTransportMode {
    return this.ws?.readyState === WebSocket.OPEN ? "websocket" : "polling";
  }

  start() {
    this.stopped = false;
    void this.connectWs();
    this.startPolling();
  }

  stop() {
    this.stopped = true;
    this.clearPoll();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  sendOverSocket(payload: Record<string, unknown>): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    this.ws.send(JSON.stringify(payload));
    return true;
  }

  private clearPoll() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private startPolling() {
    const interval = this.opts.pollIntervalMs ?? 4_000;
    this.clearPoll();
    this.pollTimer = setInterval(() => {
      void this.runPoll();
    }, interval);
    void this.runPoll();
  }

  private async runPoll() {
    if (this.stopped) return;
    try {
      const items = await this.opts.pollAfter();
      for (const message of items) {
        this.opts.onMessage(message);
      }
      if (this.ws?.readyState !== WebSocket.OPEN) {
        this.opts.onModeChange("polling");
      }
    } catch {
      this.opts.onModeChange("polling");
    }
  }

  private async connectWs() {
    if (this.stopped) return;
    const maxAttempts = this.opts.maxReconnectAttempts ?? 6;
    if (this.reconnectAttempt > maxAttempts) {
      this.opts.onModeChange("polling");
      return;
    }
    try {
      const token = await this.opts.issueWsToken();
      const url = `${this.opts.wsBaseUrl}/ws/chat?token=${encodeURIComponent(token)}&conversation_id=${encodeURIComponent(this.opts.conversationId)}`;
      const socket = new WebSocket(url);
      this.ws = socket;
      socket.onopen = () => {
        this.reconnectAttempt = 0;
        this.opts.onModeChange("websocket");
        socket.send(JSON.stringify({ type: "ping" }));
      };
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(String(event.data)) as WsEnvelope;
          if (data.type === "message" || data.type === "ack") {
            this.opts.onMessage(data.message);
          } else if (data.type === "read") {
            this.opts.onRead({
              user_id: data.user_id,
              message_id: data.message_id,
              read_at: data.read_at,
            });
          }
        } catch {
          /* ignore malformed frame */
        }
      };
      socket.onclose = () => {
        if (this.stopped) return;
        this.opts.onModeChange("polling");
        this.reconnectAttempt += 1;
        const delay = Math.min(1_000 * 2 ** this.reconnectAttempt, 12_000);
        window.setTimeout(() => {
          void this.connectWs();
        }, delay);
      };
      socket.onerror = () => {
        this.opts.onModeChange("polling");
      };
    } catch {
      this.reconnectAttempt += 1;
      this.opts.onModeChange("polling");
      const delay = Math.min(1_000 * 2 ** this.reconnectAttempt, 12_000);
      window.setTimeout(() => {
        void this.connectWs();
      }, delay);
    }
  }
}

export function apiBaseToWsBase(apiBase: string): string {
  if (apiBase.startsWith("https://")) return apiBase.replace(/^https/, "wss");
  return apiBase.replace(/^http/, "ws");
}
