"use client";

import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { ChangePasswordValues } from "@/features/profile/schemas/change-password.schema";

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: async (values: ChangePasswordValues) => {
      await apiFetch<void>("/api/v1/auth/password/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: values.currentPassword,
          new_password: values.newPassword,
        }),
      });
    },
  });
}
