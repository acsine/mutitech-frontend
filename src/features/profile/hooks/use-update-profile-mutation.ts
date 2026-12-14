"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import type { UserProfile } from "@/features/profile/api/parse";
import { parseUserProfile } from "@/features/profile/api/parse";
import { profileKeys } from "@/features/profile/api/keys";
import { joinDistrict } from "@/features/profile/lib/district";
import type { EditProfileValues } from "@/features/profile/schemas/edit-profile.schema";
import { useSessionStore } from "@/features/auth/store/session";

type UpdatePayload = {
  display_name?: string;
  city?: string;
  district?: string;
  locale?: string;
};

function toApiPayload(values: EditProfileValues): UpdatePayload {
  return {
    display_name: values.displayName,
    city: values.city,
    district: joinDistrict(values.neighborhood, values.landmark ?? ""),
    locale: values.locale,
  };
}

/** Mise à jour optimiste du profil avec retour arrière en cas d’erreur. */
export function useUpdateProfileMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: EditProfileValues) => {
      const body = toApiPayload(values);
      const data = await apiFetch<unknown>("/api/v1/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return parseUserProfile(data);
    },
    onMutate: async (values) => {
      await qc.cancelQueries({ queryKey: profileKeys.me() });
      const previous = qc.getQueryData<UserProfile>(profileKeys.me());
      if (previous) {
        qc.setQueryData<UserProfile>(profileKeys.me(), {
          ...previous,
          display_name: values.displayName,
          city: values.city,
          district: joinDistrict(values.neighborhood, values.landmark ?? ""),
          locale: values.locale,
        });
      }
      return { previous };
    },
    onError: (_error, _values, context) => {
      if (context?.previous) {
        qc.setQueryData(profileKeys.me(), context.previous);
      }
    },
    onSuccess: (data) => {
      qc.setQueryData(profileKeys.me(), data);
      const { accessToken, expiresAt, user: sessionUser } = useSessionStore.getState();
      if (sessionUser && accessToken && expiresAt) {
        useSessionStore.getState().setSession({
          accessToken,
          expiresAt,
          user: {
            ...sessionUser,
            display_name: data.display_name,
            locale: data.locale,
          },
        });
      }
    },
  });
}
