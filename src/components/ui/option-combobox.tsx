"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  type FieldSize,
  fieldControlClass,
  fieldErrorClass,
  fieldLabelClass,
  fieldWrapperClass,
} from "@/components/ui/field-sizes";

export type OptionComboboxItem = {
  value: string;
  label: string;
  keywords?: string;
  disabled?: boolean;
  leading?: React.ReactNode;
};

export type OptionComboboxProps = {
  items: OptionComboboxItem[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  emptySearchText?: string;
  emptyListText?: string;
  allowNone?: boolean;
  noneValue?: string;
  noneLabel?: string;
  unknownLabel?: string;
  className?: string;
  popoverContentClassName?: string;
  id?: string;
  "aria-label"?: string;
  onSearchChange?: (query: string) => void;
  searchValue?: string;
  isLoading?: boolean;
  loadingText?: string;
  label?: string;
  error?: string;
  fieldSize?: FieldSize;
};

function filterValueForItem(item: OptionComboboxItem): string {
  return (item.keywords ?? `${item.label} ${item.value}`).trim();
}

export function OptionCombobox({
  items,
  value,
  onValueChange,
  disabled = false,
  placeholder = "…",
  searchPlaceholder = "Rechercher…",
  emptySearchText = "Aucun résultat.",
  emptyListText,
  allowNone = false,
  noneValue = "",
  noneLabel = "—",
  unknownLabel,
  className,
  popoverContentClassName,
  id,
  "aria-label": ariaLabel,
  onSearchChange,
  searchValue,
  isLoading = false,
  loadingText,
  label,
  error,
  fieldSize = "default",
}: OptionComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      setOpen(next);
      if (!next) onSearchChange?.("");
    },
    [onSearchChange],
  );

  const controlledSearch = onSearchChange != null && searchValue !== undefined;

  const listEmpty = items.length === 0;
  const selected = items.find((i) => i.value === value);
  const isNone = allowNone && value === noneValue;

  const triggerLabel = (() => {
    if (isNone) return noneLabel;
    if (selected) return selected.label;
    if (value && unknownLabel) return unknownLabel;
    if (value && !selected) return unknownLabel ?? value;
    return placeholder;
  })();

  const isDisabled =
    disabled ||
    (onSearchChange == null && items.length === 0 && !allowNone && !unknownLabel);

  const trigger = (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="secondary"
          role="combobox"
          aria-expanded={open}
          aria-label={ariaLabel ?? label}
          disabled={isDisabled}
          className={cn(
            "min-w-0 w-full justify-between border-hairline bg-surface px-3 font-normal text-ink-primary hover:bg-brand-surface",
            fieldControlClass(fieldSize),
            !value && !isNone && "text-placeholder",
            isDisabled && "cursor-not-allowed opacity-50",
            className,
          )}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2 truncate text-left">
            {selected?.leading}
            {triggerLabel}
          </span>
          <ChevronDown className="ml-2 size-4 shrink-0 opacity-50" aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={popoverContentClassName}
        align="start"
        onWheel={(e) => e.stopPropagation()}
      >
        {open ? (
          <Command shouldFilter={onSearchChange == null}>
            <CommandInput
              placeholder={searchPlaceholder}
              aria-label={ariaLabel ?? searchPlaceholder}
              value={controlledSearch ? searchValue : undefined}
              onValueChange={onSearchChange}
            />
            <CommandList>
              <CommandEmpty>
                {isLoading
                  ? (loadingText ?? emptySearchText)
                  : listEmpty && emptyListText != null && !allowNone
                    ? emptyListText
                    : emptySearchText}
              </CommandEmpty>
              <CommandGroup>
                {allowNone ? (
                  <CommandItem
                    value={`${noneValue} ${noneLabel}`}
                    onSelect={() => {
                      onValueChange(noneValue);
                      handleOpenChange(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 size-4 shrink-0",
                        isNone ? "opacity-100" : "opacity-0",
                      )}
                      aria-hidden
                    />
                    {noneLabel}
                  </CommandItem>
                ) : null}
                {items.map((item) => (
                  <CommandItem
                    key={item.value}
                    value={filterValueForItem(item)}
                    disabled={item.disabled}
                    onSelect={() => {
                      if (item.disabled) return;
                      onValueChange(item.value);
                      handleOpenChange(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 size-4 shrink-0",
                        value === item.value ? "opacity-100" : "opacity-0",
                      )}
                      aria-hidden
                    />
                    {item.leading ? <span className="mr-1 shrink-0">{item.leading}</span> : null}
                    {item.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        ) : null}
      </PopoverContent>
    </Popover>
  );

  if (!label) return trigger;

  return (
    <div className={fieldWrapperClass(fieldSize)}>
      <label htmlFor={id} className={fieldLabelClass(fieldSize)}>
        {label}
      </label>
      {trigger}
      {error ? <p className={fieldErrorClass(fieldSize)}>{error}</p> : null}
    </div>
  );
}