"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { useAuthReady } from "@/features/auth/hooks/use-auth-ready";
import { useSessionStore } from "@/features/auth/store/session";
import { technicianKeys } from "@/features/technician-workspace/api/keys";
import {
  parseTechnicianProfile,
  type TechnicianProfile,
} from "@/features/technician-workspace/api/parse";
import type { components } from "@/lib/api/schema";

type ProfileUpdate = components["schemas"]["TechnicianProfileUpdate"];

export function useTechnicianProfileQuery() {
  const authReady = useAuthReady();
  const hasToken = useSessionStore((s) => Boolean(s.accessToken));
  return useQuery({
    queryKey: technicianKeys.profile(),
    enabled: authReady && hasToken,
    queryFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/me/technician");
      return parseTechnicianProfile(data);
    },
  });
}

export function usePatchTechnicianProfileMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ProfileUpdate) => {
      const data = await apiFetch<unknown>("/api/v1/me/technician", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return parseTechnicianProfile(data);
    },
    onSuccess: (profile: TechnicianProfile) => {
      qc.setQueryData(technicianKeys.profile(), profile);
    },
  });
}

export function useSubmitCandidatureMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const data = await apiFetch<unknown>("/api/v1/me/technician/submit", {
        method: "POST",
      });
      return parseTechnicianProfile(data);
    },
    onSuccess: (profile) => {
      qc.setQueryData(technicianKeys.profile(), profile);
    },
  });
}
