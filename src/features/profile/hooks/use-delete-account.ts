"use client";

import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { getSessionActions } from "@/features/auth/store/session";
import type { DeleteAccountValues } from "@/features/profile/schemas/delete-account.schema";

export function useDeleteAccountMutation() {
  return useMutation({
    mutationFn: async (values: DeleteAccountValues) => {
      await apiFetch<unknown>("/api/v1/users/me", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: values.password }),
      });
    },
    onSuccess: async () => {
      getSessionActions().clearSession();
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    },
  });
}
