"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { apiFetch } from "@/lib/api/client";
import { filterItemsByQuery } from "@/lib/hooks/use-hybrid-backend-search";
import { geoKeys } from "@/features/geo/api/keys";
import { PILOT_CITIES } from "@/lib/referential/pilot-cities";

const citySchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    active: z.boolean().optional(),
  }),
);

export type ReferentialCityOption = { id: string; name: string; active?: boolean };

const fallback: ReferentialCityOption[] = PILOT_CITIES.map((c) => ({
  id: c.id,
  name: c.label,
  active: true,
}));

type Source = "referential" | "admin";

function buildUrl(source: Source, search: string | undefined, limit: number): string {
  const path =
    source === "admin" ? "/api/v1/admin/cities" : "/api/v1/referential/cities";
  const params = new URLSearchParams();
  params.set("limit", String(limit));
  if (search) params.set("search", search);
  const qs = params.toString();
  return `${path}?${qs}`;
}

export function useReferentialCitiesQuery({
  backendSearchParam,
  localFilterQuery,
  limit = 30,
  source = "referential",
  enabled = true,
}: {
  backendSearchParam?: string;
  localFilterQuery?: string;
  limit?: number;
  source?: Source;
  enabled?: boolean;
}) {
  const query = useQuery({
    queryKey:
      source === "admin"
        ? geoKeys.citiesAdmin(backendSearchParam, limit)
        : geoKeys.cities(backendSearchParam, limit),
    staleTime: 5 * 60_000,
    enabled,
    queryFn: async () => {
      try {
        const data = await apiFetch<unknown>(
          buildUrl(source, backendSearchParam, limit),
          { method: "GET" },
        );
        const parsed = citySchema.parse(data).filter((c) => c.active !== false);
        return parsed.length > 0 ? parsed : fallback;
      } catch {
        return fallback;
      }
    },
  });

  const items = useMemo(() => {
    const rows = query.data ?? [];
    const filterable = rows.map((c) => ({
      value: c.id,
      label: c.name,
    }));
    return filterItemsByQuery(filterable, localFilterQuery ?? "");
  }, [query.data, localFilterQuery]);

  return { ...query, items };
}