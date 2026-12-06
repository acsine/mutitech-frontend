"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { adminKeys } from "@/features/admin-console/api/keys";
import { adminSignedUrlSchema } from "@/features/admin-console/api/parse";

/** URL signées admin : aucune mise en cache durable (5 min côté serveur). */
export function useAdminSignedFileUrl(fileId: string | null | undefined) {
  return useQuery({
    queryKey: fileId ? adminKeys.signedUrl(fileId) : ["admin", "signed-url", "none"],
    enabled: Boolean(fileId),
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/admin/files/${fileId}/signed-url`);
      return adminSignedUrlSchema.parse(data);
    },
  });
}
