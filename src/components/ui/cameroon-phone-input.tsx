"use client";

import { formatCameroonPhoneInput } from "@/lib/phone/cameroon-phone";
import { Input, type InputProps } from "@/components/ui/input";

type Props = Omit<InputProps, "type" | "value" | "onChange" | "inputMode"> & {
  value: string;
  onChange: (formatted: string) => void;
};

/** Téléphone Cameroun : masque +237 XXX XX XX XX (chiffres uniquement à la saisie). */
export function CameroonPhoneInput({ value, onChange, onBlur, ...props }: Props) {
  return (
    <Input
      {...props}
      type="tel"
      inputMode="numeric"
      autoComplete="tel"
      value={value}
      onChange={(e) => onChange(formatCameroonPhoneInput(e.target.value))}
      onBlur={onBlur}
    />
  );
}