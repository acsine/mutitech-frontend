"use client";

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { apiFetch } from "@/lib/api/client";
import { technicianKeys } from "@/features/technician-workspace/api/keys";

const documentSchema = z.array(
  z.object({
    file_id: z.string(),
    doc_type: z.string(),
  }),
);

export type TechnicianDocumentItem = z.infer<typeof documentSchema>[number];

export function useTechnicianDocumentsQuery(enabled = true) {
  return useQuery({
    queryKey: technicianKeys.documents(),
    enabled,
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/me/technician/documents");
      return documentSchema.parse(data);
    },
  });
}