/** Ouvre le panneau cloche depuis le profil ou un lien legacy. */
export const OPEN_NOTIFICATIONS_EVENT = "multitech:open-notifications";

export const PENDING_NOTIFICATION_ID_KEY = "mt_open_notification_id";

export function dispatchOpenNotifications(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_NOTIFICATIONS_EVENT));
}

export function stashPendingNotificationId(id: string): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(PENDING_NOTIFICATION_ID_KEY, id);
}

export function consumePendingNotificationId(): string | null {
  if (typeof window === "undefined") return null;
  const id = window.sessionStorage.getItem(PENDING_NOTIFICATION_ID_KEY);
  if (id) window.sessionStorage.removeItem(PENDING_NOTIFICATION_ID_KEY);
  return id;
}