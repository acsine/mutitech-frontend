import { z } from "zod";

const conversationSchema = z.object({
  id: z.string(),
  request_id: z.string(),
  client_user_id: z.string(),
  technician_user_id: z.string(),
  status: z.string(),
  closed_at: z.string().nullable(),
  created_at: z.string(),
});

const messageSchema = z.object({
  id: z.string(),
  conversation_id: z.string(),
  sender_user_id: z.string(),
  kind: z.string(),
  body_text: z.string().nullable(),
  body_text_original: z.string().nullable().optional(),
  translation_applied: z.boolean().optional(),
  file_id: z.string().nullable(),
  created_at: z.string(),
});

const messageListSchema = z.object({
  items: z.array(messageSchema),
  next_cursor: z.string().nullable().optional(),
  has_more: z.boolean().optional(),
});

const missionListSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      request_id: z.string(),
      quote_id: z.string(),
      status: z.string(),
      technician_user_id: z.string(),
    }),
  ),
  next_cursor: z.string().nullable().optional(),
  has_more: z.boolean().optional(),
});

export type Conversation = z.infer<typeof conversationSchema>;
export type ChatMessage = z.infer<typeof messageSchema>;
export type ChatMessageList = z.infer<typeof messageListSchema>;
export type ChatMissionSummary = z.infer<typeof missionListSchema>["items"][number];

export function parseConversation(payload: unknown) {
  return conversationSchema.parse(payload);
}

export function parseMessageList(payload: unknown) {
  return messageListSchema.parse(payload);
}

export function parseMessage(payload: unknown) {
  return messageSchema.parse(payload);
}

export { messageSchema };

export function parseMissionListForChat(payload: unknown) {
  return missionListSchema.parse(payload);
}
