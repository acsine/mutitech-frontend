"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiFetch } from "@/lib/api/client";
import { adminKeys } from "@/features/admin-console/api/keys";
import {
  citySchema,
  districtSchema,
  platformSettingCatalogItemSchema,
  settingSchema,
  specialtySchema,
} from "@/features/admin-console/api/parse";
import { PLATFORM_SETTING_KEYS } from "@/features/admin-console/lib/settings-keys";

const list = <T>(schema: z.ZodType<T>) => z.array(schema);

export function useSpecialtiesQuery() {
  return useQuery({
    queryKey: adminKeys.specialties(),
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/admin/specialties");
      return list(specialtySchema).parse(data);
    },
  });
}

export function useCitiesQuery() {
  return useQuery({
    queryKey: adminKeys.cities(),
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/admin/cities?limit=100");
      return list(citySchema).parse(data);
    },
  });
}

export function useDistrictsQuery(cityId: string | undefined) {
  return useQuery({
    queryKey: adminKeys.districts(cityId ?? ""),
    enabled: Boolean(cityId),
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/admin/cities/${cityId}/districts`);
      return list(districtSchema).parse(data);
    },
  });
}

export function usePlatformSettingsCatalogQuery() {
  return useQuery({
    queryKey: adminKeys.settingsCatalog(),
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/admin/settings");
      return z.array(platformSettingCatalogItemSchema).parse(data);
    },
  });
}

export function usePlatformSettingQuery(key: string) {
  return useQuery({
    queryKey: adminKeys.setting(key),
    queryFn: async () => {
      try {
        const data = await apiFetch<unknown>(`/api/v1/admin/settings/${key}`);
        return settingSchema.parse(data);
      } catch {
        return null;
      }
    },
  });
}

export function useReferentialMutations() {
  const qc = useQueryClient();
  const invalidate = () => void qc.invalidateQueries({ queryKey: adminKeys.all });

  const createSpecialty = useMutation({
    mutationFn: async (body: { code: string; label: string }) => {
      await apiFetch("/api/v1/admin/specialties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    },
    onSuccess: invalidate,
  });

  const createCity = useMutation({
    mutationFn: async (name: string) => {
      await apiFetch("/api/v1/admin/cities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
    },
    onSuccess: invalidate,
  });

  const createDistrict = useMutation({
    mutationFn: async (body: { city_id: string; name: string }) => {
      await apiFetch("/api/v1/admin/districts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    },
    onSuccess: invalidate,
  });

  const upsertSetting = useMutation({
    mutationFn: async ({
      key,
      value,
      description,
    }: {
      key: string;
      value: Record<string, unknown>;
      description?: string;
    }) => {
      const data = await apiFetch<unknown>(`/api/v1/admin/settings/${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value, description }),
      });
      return settingSchema.parse(data);
    },
    onSuccess: (_res, vars) => {
      void qc.invalidateQueries({ queryKey: adminKeys.setting(vars.key) });
    },
  });

  return {
    createSpecialty,
    createCity,
    createDistrict,
    upsertSetting,
    settingKeys: PLATFORM_SETTING_KEYS,
  };
}
