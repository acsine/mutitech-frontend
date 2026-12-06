/** Fabrique de clés TanStack Query pour le module profil. */
export const profileKeys = {
  all: ["profile"] as const,
  me: () => [...profileKeys.all, "me"] as const,
  sessions: () => [...profileKeys.all, "sessions"] as const,
  notificationPrefs: () => [...profileKeys.all, "notification-prefs"] as const,
  cities: () => [...profileKeys.all, "cities"] as const,
  technician: () => [...profileKeys.all, "technician"] as const,
  signedUrl: (fileId: string) => [...profileKeys.all, "signed-url", fileId] as const,
};
