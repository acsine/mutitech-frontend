"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/cn";

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export type SearchableSelectOption = {
  id: string;
  label: string;
};

/**
 * Liste déroulante avec filtre texte (villes, longues listes).
 */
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
  const autoId = useId();
  const fieldId = id ?? autoId;
  const listId = `${fieldId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const selected = options.find((o) => o.id === value);

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) return [...options];
    return options.filter((o) => normalizeSearch(o.label).includes(q));
  }, [options, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const displayValue = open ? query : (selected?.label ?? "");

  function choose(optionId: string) {
    onValueChange(optionId);
    setOpen(false);
    setQuery("");
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, Math.max(filtered.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter" && open && filtered[activeIndex]) {
      event.preventDefault();
      choose(filtered[activeIndex].id);
    } else if (event.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  }

  return (
    <div ref={rootRef} className={cn("relative space-y-1.5", className)}>
      <label htmlFor={fieldId} className="text-sm font-semibold text-ink-primary lg:text-base">
        {label}
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <input
          id={fieldId}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && filtered[activeIndex]
              ? `${fieldId}-opt-${filtered[activeIndex].id}`
              : undefined
          }
          disabled={disabled}
          placeholder={open ? (searchPlaceholder ?? placeholder) : placeholder}
          className={cn(
            "h-field w-full rounded-button border border-hairline bg-surface py-2 pr-10 pl-10 text-sm text-ink-primary placeholder:text-placeholder",
            "focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-tint",
            disabled && "cursor-not-allowed opacity-60",
          )}
          value={displayValue}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setOpen(true);
            setQuery(selected?.label ?? "");
          }}
          onKeyDown={onInputKeyDown}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          className="absolute top-1/2 right-2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-[var(--radius-sm)] text-muted"
          aria-label={label}
          onClick={() => {
            if (disabled) return;
            setOpen((current) => !current);
            if (!open) setQuery(selected?.label ?? "");
          }}
        >
          <ChevronDown
            className={cn("size-4 transition-transform duration-[var(--motion-fast)]", open && "rotate-180")}
            aria-hidden
          />
        </button>
      </div>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-[var(--radius-md)] border border-hairline bg-surface py-1 shadow-[var(--shadow-2)]"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-3 text-sm text-muted" role="presentation">
              {noResultsLabel}
            </li>
          ) : (
            filtered.map((option, index) => {
              const isSelected = option.id === value;
              const isActive = index === activeIndex;
              return (
                <li key={option.id} role="presentation">
                  <button
                    type="button"
                    id={`${fieldId}-opt-${option.id}`}
                    role="option"
                    aria-selected={isSelected}
                    className={cn(
                      "flex min-h-11 w-full items-center px-3 text-left text-sm font-medium",
                      isActive && "bg-brand-surface text-brand-strong",
                      isSelected && !isActive && "text-trust",
                      !isActive && !isSelected && "text-ink-primary hover:bg-canvas",
                    )}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => choose(option.id)}
                  >
                    {option.label}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      ) : null}
    </div>
  );
}