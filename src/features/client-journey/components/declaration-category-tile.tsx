"use client";

import type { ComponentPropsWithoutRef } from "react";
import { Check, Wrench } from "lucide-react";
import { cn } from "@/lib/cn";
import { DECLARATION_SPECIALTY_ICONS } from "@/features/client-journey/lib/declaration-specialty-icons";
import type { PILOT_SPECIALTIES } from "@/lib/referential/pilot-specialties";
import type { PublicSpecialty } from "@/lib/referential/use-public-specialties";

type SpecialtyCode = (typeof PILOT_SPECIALTIES)[number]["code"];

function iconForCode(code: string) {
  if (!(code in DECLARATION_SPECIALTY_ICONS)) {
    return Wrench;
  }
  return DECLARATION_SPECIALTY_ICONS[code as SpecialtyCode];
}

export function DeclarationCategoryTile({
  specialty,
  selected,
  className,
  ...props
}: {
  specialty: PublicSpecialty;
  selected: boolean;
} & ComponentPropsWithoutRef<"button">) {
  const Icon = iconForCode(specialty.code);

  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "group relative flex min-h-24 w-full flex-col gap-3 rounded-[var(--radius-lg)] border px-3 py-3.5 text-left transition-[border-color,background-color,box-shadow] duration-[var(--motion-fast)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:min-h-[7.5rem] lg:px-4 lg:py-4",
        selected
          ? "border-brand-strong bg-brand-surface shadow-[var(--shadow-1)] ring-2 ring-brand-strong/25"
          : "border-hairline bg-surface hover:border-brand hover:bg-brand-surface/60",
        className,
      )}
      {...props}
    >
      {selected ? (
        <span
          className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-brand-strong text-white"
          aria-hidden
        >
          <Check className="size-3.5" />
        </span>
      ) : null}
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] transition-colors duration-[var(--motion-fast)]",
          selected
            ? "bg-brand-strong text-white"
            : "bg-canvas text-brand-strong group-hover:bg-brand-tint",
        )}
        aria-hidden
      >
        <Icon className="size-5" strokeWidth={2.25} />
      </span>
      <span
        className={cn(
          "text-sm font-semibold leading-snug lg:text-[15px]",
          selected ? "text-brand-strong" : "text-ink-primary",
        )}
      >
        {specialty.label}
      </span>
    </button>
  );
}