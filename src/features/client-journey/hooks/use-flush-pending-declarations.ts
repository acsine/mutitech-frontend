"use client";

import { useEffect } from "react";
import { useCreateRequestMutation } from "@/features/client-journey/hooks/use-create-request";
import { usePendingDeclarationStore } from "@/features/client-journey/store/declaration-draft";
import type { DeclarationDraft } from "@/features/client-journey/schemas/declaration.schema";

function toPayload(draft: DeclarationDraft) {
  return {
    specialty_id: draft.specialtyId,
    description: draft.description,
    urgency: draft.urgency,
    phone: draft.phone,
    email: draft.email || null,
    city_id: draft.cityId ?? null,
    district_id: draft.districtId ?? null,
    latitude: draft.latitude,
    longitude: draft.longitude,
    photo_file_ids: draft.photoFileIds ?? [],
    assignment_mode: draft.assignmentMode,
    turnstile_token: draft.turnstileToken,
  };
}

/** Envoie la file hors ligne lorsque le réseau revient (même Idempotency-Key). */
export function useFlushPendingDeclarations() {
  const queue = usePendingDeclarationStore((s) => s.queue);
  const dequeue = usePendingDeclarationStore((s) => s.dequeue);
  const mutation = useCreateRequestMutation();

  useEffect(() => {
    if (!navigator.onLine || queue.length === 0) return;
    const item = queue[0];
    if (!item) return;
    mutation
      .mutateAsync({
        payload: toPayload(item.payload),
        idempotencyKey: item.idempotencyKey,
      })
      .then(() => dequeue(item.idempotencyKey))
      .catch(() => {
        /* conserve la file pour une prochaine tentative */
      });
  }, [dequeue, mutation, queue]);
}
