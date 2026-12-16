"use client";

import { useRef } from "react";
import { useNavigationLoadingStore } from "@/lib/navigation/navigation-loading-store";

/**
 * Conserve un état busy jusqu’à la transition de page suivante.
 * Relâche tout de suite si busy redevient faux sans overlay (erreur, mutation sans nav).
 */
export function useHoldLoadingUntilNavigation(busy: boolean): boolean {
  const navPending = useNavigationLoadingStore((s) => s.depth > 0);
  const heldRef = useRef(false);
  if (busy) {
    heldRef.current = true;
  } else if (!navPending) {
    heldRef.current = false;
  }
  return busy || heldRef.current;
}
