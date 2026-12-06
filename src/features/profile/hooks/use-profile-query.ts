"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { profileKeys } from "@/features/profile/api/keys";
import { parseUserProfile } from "@/features/profile/api/parse";

/** Profil connecté (`GET /api/v1/users/me`). */
export function useProfileQuery() {
  return useQuery({
    queryKey: profileKeys.me(),
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/users/me", { method: "GET" });
      return parseUserProfile(data);
    },
  });
}
