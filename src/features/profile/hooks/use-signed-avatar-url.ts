"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { parseSignedUrl } from "@/features/profile/api/parse";
import { profileKeys } from "@/features/profile/api/keys";

export function useSignedAvatarUrl(fileId: string | null | undefined) {
  return useQuery({
    queryKey: profileKeys.signedUrl(fileId ?? "none"),
    enabled: Boolean(fileId),
    staleTime: 60_000,
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/files/${fileId}/signed-url`, {
        method: "GET",
      });
      return parseSignedUrl(data);
    },
  });
}
