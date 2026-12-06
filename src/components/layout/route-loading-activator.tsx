"use client";

import { useEffect } from "react";
import { useNavigationLoadingStore } from "@/lib/navigation/navigation-loading-store";

/** Utilisé par loading.tsx : signale le chargement RSC sans dupliquer l’overlay. */
export function RouteLoadingActivator() {
  const start = useNavigationLoadingStore((s) => s.start);
  const end = useNavigationLoadingStore((s) => s.end);

  useEffect(() => {
    start();
    return () => end();
  }, [end, start]);

  return null;
}