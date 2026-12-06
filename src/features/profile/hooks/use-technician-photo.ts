"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { parseTechnicianProfile } from "@/features/profile/api/parse";
import { profileKeys } from "@/features/profile/api/keys";
import { isTechnicianRole } from "@/features/auth/lib/roles";

export function useTechnicianProfileQuery(role: string | undefined) {
  return useQuery({
    queryKey: profileKeys.technician(),
    enabled: Boolean(role && isTechnicianRole(role)),
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/me/technician", { method: "GET" });
      return parseTechnicianProfile(data);
    },
  });
}

export function usePatchTechnicianPhotoMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (photoFileId: string) => {
      const data = await apiFetch<unknown>("/api/v1/me/technician", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo_file_id: photoFileId }),
      });
      return parseTechnicianProfile(data);
    },
    onSuccess: (data) => {
      qc.setQueryData(profileKeys.technician(), data);
    },
  });
}
