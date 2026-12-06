import type { SessionItem } from "@/features/profile/api/parse";

/** Vue regroupée — une ligne par appareil (plusieurs refresh tokens = une seule entrée). */
export type GroupedDeviceSession = {
  key: string;
  device_id: string | null;
  device_label: string | null;
  platform: string | null;
  session_ids: string[];
  last_active_at: string;
  is_current: boolean;
};

function groupKey(session: SessionItem): string {
  const deviceId = session.device_id?.trim();
  if (deviceId) {
    return `device:${deviceId}`;
  }
  const label = (session.device_label ?? "").trim().toLowerCase();
  const platform = (session.platform ?? "web").trim().toLowerCase();
  return `anon:${label}:${platform}`;
}

/** Regroupe les sessions actives par `device_id` (ou libellé + plateforme). */
export function groupSessionsByDevice(
  sessions: SessionItem[],
  currentDeviceId: string | null,
): GroupedDeviceSession[] {
  const map = new Map<string, GroupedDeviceSession>();

  for (const session of sessions) {
    const key = groupKey(session);
    const isCurrent =
      Boolean(currentDeviceId) && session.device_id === currentDeviceId;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        key,
        device_id: session.device_id ?? null,
        device_label: session.device_label ?? null,
        platform: session.platform ?? null,
        session_ids: [session.id],
        last_active_at: session.created_at,
        is_current: isCurrent,
      });
      continue;
    }
    existing.session_ids.push(session.id);
    if (session.created_at > existing.last_active_at) {
      existing.last_active_at = session.created_at;
    }
    if (isCurrent) {
      existing.is_current = true;
    }
    if (!existing.device_label && session.device_label) {
      existing.device_label = session.device_label;
    }
  }

  return [...map.values()].sort((a, b) => {
    if (a.is_current !== b.is_current) {
      return a.is_current ? -1 : 1;
    }
    return b.last_active_at.localeCompare(a.last_active_at);
  });
}