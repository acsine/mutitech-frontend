"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { DeclarationDraft } from "@/features/client-journey/schemas/declaration.schema";
import {
  declarationDefaultCenter,
  sanitizeDeclarationPersist,
} from "@/features/client-journey/store/sanitize-declaration-persist";

const DOUALA_CENTER = declarationDefaultCenter;

type DeclarationDraftState = {
  step: number;
  draft: Partial<DeclarationDraft>;
  idempotencyKey: string | null;
  setStep: (step: number) => void;
  patchDraft: (patch: Partial<DeclarationDraft>) => void;
  setIdempotencyKey: (key: string) => void;
  reset: () => void;
};

export const useDeclarationDraftStore = create<DeclarationDraftState>()(
  persist(
    (set) => ({
      step: 0,
      draft: {
        assignmentMode: "platform",
        urgency: "normal",
        latitude: DOUALA_CENTER.latitude,
        longitude: DOUALA_CENTER.longitude,
        photoFileIds: [],
      },
      idempotencyKey: null,
      setStep: (step) =>
        set({ step: Math.min(Math.max(Math.floor(step), 0), 3) }),
      patchDraft: (patch) => set((state) => ({ draft: { ...state.draft, ...patch } })),
      setIdempotencyKey: (key) => set({ idempotencyKey: key }),
      reset: () =>
        set({
          step: 0,
          draft: {
            assignmentMode: "platform",
            urgency: "normal",
            latitude: DOUALA_CENTER.latitude,
            longitude: DOUALA_CENTER.longitude,
            photoFileIds: [],
          },
          idempotencyKey: null,
        }),
    }),
    {
      name: "mt-declaration-draft",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        step: state.step,
        draft: state.draft,
        idempotencyKey: state.idempotencyKey,
      }),
      merge: (persisted, current) => {
        const safe = sanitizeDeclarationPersist(persisted);
        if (!safe) {
          return current;
        }
        return {
          ...current,
          step: typeof safe.step === "number" ? safe.step : current.step,
          draft: {
            ...current.draft,
            ...(safe.draft as Partial<DeclarationDraft>),
          },
          idempotencyKey:
            safe.idempotencyKey === null || typeof safe.idempotencyKey === "string"
              ? safe.idempotencyKey
              : current.idempotencyKey,
        };
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          useDeclarationDraftStore.getState().reset();
        }
      },
    },
  ),
);

type PendingDeclaration = {
  idempotencyKey: string;
  payload: DeclarationDraft;
  createdAt: number;
};

type PendingQueueState = {
  queue: PendingDeclaration[];
  enqueue: (item: PendingDeclaration) => void;
  dequeue: (key: string) => void;
};

/** File d’envoi hors ligne — même clé d’idempotence pour éviter les doublons. */
export const usePendingDeclarationStore = create<PendingQueueState>()(
  persist(
    (set) => ({
      queue: [],
      enqueue: (item) =>
        set((state) => ({
          queue: state.queue.some((q) => q.idempotencyKey === item.idempotencyKey)
            ? state.queue
            : [...state.queue, item],
        })),
      dequeue: (key) =>
        set((state) => ({
          queue: state.queue.filter((q) => q.idempotencyKey !== key),
        })),
    }),
    { name: "mt-declaration-pending" },
  ),
);
