import type { components } from "@/lib/api/schema";

type DeviceInfo = components["schemas"]["DeviceInfo"];

const STORAGE_KEY = "mt_device_id";

/** Identifiant d'appareil stable pour les sessions (hors jetons). */
export function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "web-ssr";
  try {
    const existing = window.localStorage.getItem(STORAGE_KEY);
    if (existing) return existing;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `web-${Date.now()}`;
    window.localStorage.setItem(STORAGE_KEY, id);
    return id;
  } catch {
    return "web-ephemeral";
  }
}

/** Métadonnées appareil attendues par l'API auth. */
export function buildDeviceInfo(): DeviceInfo {
  if (typeof window === "undefined") {
    return {
      device_id: "next-server",
      platform: "web",
      app_version: "0.1.0",
      label: "MULTI-TECH — serveur Next.js",
    };
  }
  const device_id = getOrCreateDeviceId();
  let label = "Navigateur web";
  if (typeof navigator !== "undefined") {
    const ua = navigator.userAgent;
    const browser = ua.includes("Edg/")
      ? "Edge"
      : ua.includes("Chrome/")
        ? "Chrome"
        : ua.includes("Firefox/")
          ? "Firefox"
          : "Safari";
    label = `${browser} — MULTI-TECH Web`;
  }
  return {
    device_id,
    platform: "web",
    app_version: "0.1.0",
    label,
  };
}
