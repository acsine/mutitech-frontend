import { z } from "zod";

const notificationSchema = z.object({
  id: z.string(),
  notification_type: z.string(),
  title: z.string(),
  body: z.string(),
  data_json: z.record(z.unknown()),
  read_at: z.string().nullable(),
  created_at: z.string(),
});

const listSchema = z.object({
  items: z.array(notificationSchema),
  next_cursor: z.string().nullable().optional(),
  has_more: z.boolean().optional(),
});

export type NotificationItem = z.infer<typeof notificationSchema>;
export type NotificationList = z.infer<typeof listSchema>;

export function parseNotificationList(payload: unknown) {
  return listSchema.parse(payload);
}
