export const chatKeys = {
  all: ["chat"] as const,
  conversation: (id: string) => [...chatKeys.all, "conversation", id] as const,
  conversationByRequest: (requestId: string) =>
    [...chatKeys.all, "by-request", requestId] as const,
  messages: (conversationId: string) =>
    [...chatKeys.all, "messages", conversationId] as const,
  threads: (role: string) => [...chatKeys.all, "threads", role] as const,
};
