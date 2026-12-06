"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const LENGTH = 6;

export type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  error?: string;
  expiresInSeconds?: number;
  attemptsRemaining?: number;
  shakeKey?: number;
};

/** Saisie OTP 6 chiffres : collage, retour arrière, soumission auto, secousse erreur. */
export function OtpInput({
  value,
  onChange,
  onComplete,
  disabled,
  error,
  expiresInSeconds,
  attemptsRemaining,
  shakeKey = 0,
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const reduceMotion = useReducedMotion();
  const [shake, setShake] = useState(false);
  const digits = value.padEnd(LENGTH, " ").slice(0, LENGTH).split("");

  const commit = useCallback(
    (next: string) => {
      const cleaned = next.replace(/\D/g, "").slice(0, LENGTH);
      onChange(cleaned);
      if (cleaned.length === LENGTH) {
        onComplete?.(cleaned);
      }
    },
    [onChange, onComplete],
  );

  useEffect(() => {
    const firstEmpty = value.length < LENGTH ? value.length : LENGTH - 1;
    inputsRef.current[firstEmpty]?.focus();
  }, [value]);

  useEffect(() => {
    if (error) {
      setShake(true);
      const t = window.setTimeout(() => setShake(false), 500);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [error, shakeKey]);

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    commit(event.clipboardData.getData("text"));
  };

  const timerLabel =
    expiresInSeconds !== undefined
      ? `${String(Math.floor(expiresInSeconds / 60)).padStart(2, "0")}:${String(
          expiresInSeconds % 60,
        ).padStart(2, "0")}`
      : null;

  const motionProps =
    shake && !reduceMotion
      ? {
          animate: { x: [0, -8, 8, -6, 6, 0] },
          transition: { duration: 0.45 },
        }
      : {};

  return (
    <div className="space-y-3">
      <motion.div
        className="flex justify-between gap-2"
        role="group"
        aria-label="Code à 6 chiffres"
        {...motionProps}
        key={shakeKey}
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputsRef.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={1}
            disabled={disabled}
            value={digit.trim()}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "otp-error" : undefined}
            className={cn(
              "h-12 w-11 rounded-[var(--radius-md)] border border-hairline bg-surface text-center text-lg font-semibold tabular-nums",
              error && "border-error",
            )}
            onPaste={index === 0 ? handlePaste : undefined}
            onChange={(e) => {
              const char = e.target.value.replace(/\D/g, "").slice(-1);
              const chars = value.split("");
              chars[index] = char;
              commit(chars.join("").replace(/\s/g, ""));
              if (char && index < LENGTH - 1) inputsRef.current[index + 1]?.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digit.trim() && index > 0) {
                inputsRef.current[index - 1]?.focus();
              }
            }}
          />
        ))}
      </motion.div>
      {timerLabel ? (
        <p className="text-center text-[13px] text-muted" aria-live="polite">
          Expire dans {timerLabel}
        </p>
      ) : null}
      {attemptsRemaining !== undefined ? (
        <p className="text-center text-[12px] text-muted" aria-live="polite">
          {attemptsRemaining > 0
            ? `${attemptsRemaining} tentative${attemptsRemaining > 1 ? "s" : ""} restante${attemptsRemaining > 1 ? "s" : ""}`
            : "Plus aucune tentative disponible"}
        </p>
      ) : null}
      {error ? (
        <p id="otp-error" className="text-center text-[12px] text-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
