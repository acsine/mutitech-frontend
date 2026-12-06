export const notificationKeys = {
  all: ["notifications"] as const,
  list: (unreadOnly?: boolean) =>
    [...notificationKeys.all, "list", unreadOnly ? "unread" : "all"] as const,
};
