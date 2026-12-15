"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetchBlob } from "@/lib/files/api-fetch-blob";
import { useBlobObjectUrl } from "@/lib/files/use-blob-object-url";

/** Contenu fichier technicien / client (identité chiffrée en stockage). */
export function useFileContent(fileId: string | null | undefined) {
  const query = useQuery({
    queryKey: ["files", "content", fileId],
    enabled: Boolean(fileId),
    staleTime: 4 * 60_000,
    queryFn: async () =>
      apiFetchBlob(`/api/v1/files/${encodeURIComponent(fileId!)}/content`),
  });

  const objectUrl = useBlobObjectUrl(query.data?.blob);

  return {
    ...query,
    objectUrl,
    mime: query.data?.mime ?? "",
  };
}