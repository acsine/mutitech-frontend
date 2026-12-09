"use client";

import { useEffect, useState } from "react";
import { useSessionStore } from "@/features/auth/store/session";

/** True quand localStorage est rehydraté et le bootstrap cookie/refresh est terminé. */
export function useAuthReady(): boolean {
  const [persistHydrated, setPersistHydrated] = useState(false);
  const authBootstrapDone = useSessionStore((s) => s.authBootstrapDone);

  useEffect(() => {
    const persist = useSessionStore.persist;
    if (!persist) {
      setPersistHydrated(true);
      return;
    }
    if (persist.hasHydrated()) {
      setPersistHydrated(true);
      return;
    }
    return persist.onFinishHydration(() => {
      setPersistHydrated(true);
    });
  }, []);

  return persistHydrated && authBootstrapDone;
}