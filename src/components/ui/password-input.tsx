"use client";

import { Eye, EyeOff } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import {
  type FieldSize,
  fieldControlClass,
  fieldErrorClass,
  fieldLabelClass,
} from "@/components/ui/field-sizes";

export type PasswordRule = { id: string; label: string; ok: boolean };

export type PasswordInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  rules?: PasswordRule[];
  autoComplete?: string;
  fieldSize?: FieldSize;
};

/** Mot de passe avec bascule affichage et checklist optionnelle. */
export function PasswordInput({
  label,
  value,
  onChange,
  error,
  rules,
  autoComplete = "current-password",
  fieldSize = "default",
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const fieldId = "password-field";
  const strength = useMemo(() => rules?.filter((r) => r.ok).length ?? 0, [rules]);

  return (
    <div className="space-y-2">
      <label htmlFor={fieldId} className={fieldLabelClass(fieldSize)}>
        {label}
      </label>
      <div className="relative">
        <input
          id={fieldId}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          className={cn(
            "w-full rounded-[var(--radius-md)] border border-hairline bg-surface pr-12",
            fieldControlClass(fieldSize),
            fieldSize === "default" ? "pl-3.5" : "pl-4",
            error && "border-error",
          )}
        />
        <button
          type="button"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-2 text-muted"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        >
          {visible ? (
            <EyeOff className={fieldSize === "default" ? "size-4" : "size-5"} />
          ) : (
            <Eye className={fieldSize === "default" ? "size-4" : "size-5"} />
          )}
        </button>
      </div>
      {rules ? (
        <ul className="grid grid-cols-4 gap-1">
          {[0, 1, 2, 3].map((i) => (
            <li
              key={i}
              className={cn(
                "h-1.5 rounded-full",
                strength > i ? "bg-success" : "bg-hairline",
              )}
              aria-hidden
            />
          ))}
        </ul>
      ) : null}
      {rules ? (
        <ul className="space-y-1 text-[12px] text-muted">
          {rules.map((rule) => (
            <li key={rule.id} className={rule.ok ? "text-success" : undefined}>
              {rule.label}
            </li>
          ))}
        </ul>
      ) : null}
      {error ? (
        <p className={fieldErrorClass(fieldSize)} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
