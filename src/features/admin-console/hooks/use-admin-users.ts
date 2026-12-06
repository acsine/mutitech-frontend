"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { adminKeys, type UserListFilters } from "@/features/admin-console/api/keys";
import {
  createAdminResponseSchema,
  paginatedUsersSchema,
} from "@/features/admin-console/api/parse";
import type { CreateAdminValues } from "@/features/admin-console/schemas/create-admin.schema";
import type { UserStatusValues } from "@/features/admin-console/schemas/user-status.schema";

export function useAdminUsersQuery(filters: UserListFilters) {
  return useQuery({
    queryKey: adminKeys.users(filters),
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(filters.page),
        limit: String(filters.limit),
      });
      if (filters.role) params.set("role", filters.role);
      if (filters.status) params.set("status", filters.status);
      if (filters.search) params.set("search", filters.search);
      const data = await apiFetch<unknown>(`/api/v1/admin/users?${params}`);
      return paginatedUsersSchema.parse(data);
    },
  });
}

export function useUpdateUserStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      body,
    }: {
      userId: string;
      body: UserStatusValues;
    }) => {
      await apiFetch(`/api/v1/admin/users/${userId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

export function useCreateAdminMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateAdminValues) => {
      const data = await apiFetch<unknown>("/api/v1/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return createAdminResponseSchema.parse(data);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}
