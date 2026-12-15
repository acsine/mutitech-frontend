"use client";

import type { ChangeEvent, ChangeEventHandler } from "react";
import { useTranslations } from "next-intl";
import {
  OptionCombobox,
  type OptionComboboxItem,
  type OptionComboboxProps,
} from "@/components/ui/option-combobox";
import { type FieldSize } from "@/components/ui/field-sizes";

export type SelectOption = OptionComboboxItem;

type SelectProps = {
  label: string;
  error?: string;
  fieldSize?: FieldSize;
  className?: string;
  id?: string;
  name?: string;
  disabled?: boolean;
  value: string;
  options: readonly SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  noResultsLabel?: string;
  allowNone?: boolean;
  noneValue?: string;
  noneLabel?: string;
  onValueChange?: (value: string) => void;
  /** Rétrocompat migration depuis `<select onChange>`. */
  onChange?: ChangeEventHandler<HTMLSelectElement>;
} & Pick<
  OptionComboboxProps,
  | "onSearchChange"
  | "searchValue"
  | "isLoading"
  | "loadingText"
  | "emptyListText"
  | "unknownLabel"
  | "popoverContentClassName"
>;

export function Select({
  label,
  error,
  fieldSize = "default",
  className,
  id,
  disabled,
  value,
  options,
  placeholder,
  searchPlaceholder,
  noResultsLabel,
  allowNone,
  noneValue,
  noneLabel,
  onValueChange,
  onChange,
  ...comboboxRest
}: SelectProps) {
  const t = useTranslations("Common.combobox");

  const handleChange = (next: string) => {
    onValueChange?.(next);
    if (onChange) {
      onChange({
        target: { value: next },
      } as ChangeEvent<HTMLSelectElement>);
    }
  };

  return (
    <OptionCombobox
      label={label}
      error={error}
      fieldSize={fieldSize}
      className={className}
      id={id}
      disabled={disabled}
      value={value}
      items={[...options]}
      placeholder={placeholder}
      searchPlaceholder={searchPlaceholder ?? t("searchPlaceholder")}
      emptySearchText={noResultsLabel ?? t("noResults")}
      allowNone={allowNone}
      noneValue={noneValue}
      noneLabel={noneLabel}
      onValueChange={handleChange}
      {...comboboxRest}
    />
  );
}