import { useCallback, useEffect, useRef, useState } from "react";

/** Compte à rebours en secondes — compatible fake timers (Vitest). */
export function useCountdown(initialSeconds: number, active = true) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const initialRef = useRef(initialSeconds);

  const reset = useCallback((next?: number) => {
    const value = next ?? initialRef.current;
    initialRef.current = value;
    setSeconds(value);
  }, []);

  useEffect(() => {
    initialRef.current = initialSeconds;
    setSeconds(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (!active || seconds <= 0) return;
    const id = window.setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [active, seconds]);

  return { seconds, expired: seconds <= 0, reset };
}
