export const notificationKeys = {
  all: ["notifications"] as const,
  list: (unreadOnly?: boolean) =>
    [...notificationKeys.all, "list", unreadOnly ? "unread" : "all"] as const,
  unreadCount: () => [...notificationKeys.all, "unread-count"] as const,
};
