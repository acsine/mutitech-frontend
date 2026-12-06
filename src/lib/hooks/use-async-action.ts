"use client";

import { useCallback, useState } from "react";

/**
 * Encapsule une action async pour brancher `loading` sur le bouton.
 */
export function useAsyncAction<T extends readonly unknown[]>(
  action: (...args: T) => Promise<void> | void,
): {
  run: (...args: T) => Promise<void>;
  loading: boolean;
} {
  const [loading, setLoading] = useState(false);
  const run = useCallback(
    async (...args: T) => {
      setLoading(true);
      try {
        await action(...args);
      } finally {
        setLoading(false);
      }
    },
    [action],
  );
  return { run, loading };
}