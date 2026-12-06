"use client";

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { apiFetch } from "@/lib/api/client";

const signedSchema = z.object({
  url: z.string(),
  expires_in: z.number(),
});

export function useSignedFileUrl(fileId: string | null | undefined) {
  return useQuery({
    queryKey: ["files", "signed", fileId],
    enabled: Boolean(fileId),
    staleTime: 4 * 60_000,
    queryFn: async () => {
      const data = await apiFetch<unknown>(`/api/v1/files/${fileId}/signed-url`);
      return signedSchema.parse(data);
    },
  });
}
