"use client";

import { Select, type SelectOption } from "@/components/ui/select";

export type SearchableSelectOption = SelectOption;

/** @deprecated Utiliser `Select` avec `options`. */
export function SearchableSelect({
  id,
  label,
  placeholder,
  searchPlaceholder,
  noResultsLabel,
  value,
  onValueChange,
  options,
  disabled,
  className,
}: {
  id?: string;
  label: string;
  placeholder: string;
  searchPlaceholder?: string;
  noResultsLabel: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SearchableSelectOption[];
  disabled?: boolean;
  className?: string;
}) {
  return (
    <Select
      id={id}
      className={className}
      label={label}
      placeholder={placeholder}
      searchPlaceholder={searchPlaceholder}
      noResultsLabel={noResultsLabel}
      value={value}
      onValueChange={onValueChange}
      options={options}
      disabled={disabled}
    />
  );
}