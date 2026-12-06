"use client";

import { useCallback, useEffect, useState } from "react";

/** Détection des modifications non enregistrées (navigation et fermeture d’onglet). */
export function useUnsavedChanges(isDirty: boolean) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  useEffect(() => {
    if (!isDirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const requestLeave = useCallback(
    (action: () => void) => {
      if (!isDirty) {
        action();
        return;
      }
      setPendingAction(() => action);
      setConfirmOpen(true);
    },
    [isDirty],
  );

  const confirmLeave = useCallback(() => {
    setConfirmOpen(false);
    pendingAction?.();
    setPendingAction(null);
  }, [pendingAction]);

  const cancelLeave = useCallback(() => {
    setConfirmOpen(false);
    setPendingAction(null);
  }, []);

  return { confirmOpen, requestLeave, confirmLeave, cancelLeave };
}
