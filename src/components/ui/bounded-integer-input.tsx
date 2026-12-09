"use client";

import { Input, type InputProps } from "@/components/ui/input";

type Props = Omit<InputProps, "type" | "value" | "onChange" | "inputMode"> & {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

/** Entier borné : refuse lettres et symboles, borne à chaque frappe. */
export function BoundedIntegerInput({
  value,
  min,
  max,
  onChange,
  onBlur,
  ...props
}: Props) {
  return (
    <Input
      {...props}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={Number.isFinite(value) ? String(value) : ""}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "");
        if (digits === "") {
          onChange(min);
          return;
        }
        const parsed = Number.parseInt(digits, 10);
        if (Number.isNaN(parsed)) {
          onChange(min);
          return;
        }
        onChange(Math.min(max, Math.max(min, parsed)));
      }}
      onBlur={onBlur}
    />
  );
}