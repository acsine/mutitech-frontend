"use client";

import { useEffect, useMemo, useState } from "react";

/** Seuil : préfixe API et filtre local. */
export const SEARCH_MIN_CHARS = 2;

export const BACKEND_SEARCH_MIN_CHARS = SEARCH_MIN_CHARS;

export const MIN_CHARS_HINT_I18N = { count: BACKEND_SEARCH_MIN_CHARS } as const;

export const BACKEND_SEARCH_DEBOUNCE_MS = 300;

export function toBackendSearchParam(
  query: string,
  minChars: number = BACKEND_SEARCH_MIN_CHARS,
): string | undefined {
  const trimmed = query.trim();
  if (trimmed.length < minChars) return undefined;
  return trimmed.slice(0, minChars);
}

export type FilterableItem = {
  value: string;
  label: string;
  keywords?: string;
};

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filterItemsByQuery<T extends FilterableItem>(
  items: T[],
  query: string,
  minChars: number = BACKEND_SEARCH_MIN_CHARS,
): T[] {
  const trimmed = query.trim();
  if (trimmed.length < minChars) return items;
  const needle = normalizeSearchText(trimmed);
  return items.filter((item) => {
    const haystack = normalizeSearchText(item.keywords ?? `${item.label} ${item.value}`);
    return haystack.includes(needle);
  });
}

/**
 * Recherche hybride : API sur le préfixe (2 chars), puis filtre local sur la page.
 */
export function useHybridBackendSearch(options?: { debounceMs?: number; minChars?: number }) {
  const debounceMs = options?.debounceMs ?? BACKEND_SEARCH_DEBOUNCE_MS;
  const minChars = options?.minChars ?? BACKEND_SEARCH_MIN_CHARS;

  const [inputSearch, setInputSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedSearch(inputSearch.trim()), debounceMs);
    return () => window.clearTimeout(id);
  }, [inputSearch, debounceMs]);

  const backendSearchParam = useMemo(
    () => toBackendSearchParam(debouncedSearch, minChars),
    [debouncedSearch, minChars],
  );

  const localFilterQuery = useMemo(() => {
    if (debouncedSearch.length < minChars) return "";
    return debouncedSearch;
  }, [debouncedSearch, minChars]);

  const showMinCharsHint =
    inputSearch.trim().length > 0 && inputSearch.trim().length < minChars;

  return {
    inputSearch,
    setInputSearch,
    debouncedSearch,
    backendSearchParam,
    localFilterQuery,
    showMinCharsHint,
    minChars,
  };
}