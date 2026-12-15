"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetchBlob } from "@/lib/files/api-fetch-blob";
import { useBlobObjectUrl } from "@/lib/files/use-blob-object-url";
import { adminKeys } from "@/features/admin-console/api/keys";

/** Contenu fichier admin (déchiffré côté API) pour affichage CNI / diplômes. */
export function useAdminFileContent(fileId: string | null | undefined) {
  const query = useQuery({
    queryKey: adminKeys.fileContent(fileId ?? ""),
    enabled: Boolean(fileId),
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
    queryFn: async () =>
      apiFetchBlob(`/api/v1/admin/files/${encodeURIComponent(fileId!)}/content`),
  });

  const objectUrl = useBlobObjectUrl(query.data?.blob);

  return {
    ...query,
    objectUrl,
    mime: query.data?.mime ?? "",
  };
}