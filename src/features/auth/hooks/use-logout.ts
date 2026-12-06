"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bffLogout, bffLogoutAll } from "@/features/auth/api/auth-bff";
import { useRouter } from "@/navigation";

/** Termine la session (cookie refresh + store) et renvoie vers la connexion. */
export function useLogoutMutation(scope: "current" | "all" = "current") {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (scope === "all") {
        await bffLogoutAll();
      } else {
        await bffLogout();
      }
    },
    onSuccess: () => {
      queryClient.clear();
      router.replace("/connexion");
    },
  });
}