"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PendingUpload } from "@/lib/files/presign-upload";
import type {
  CandidatureDocumentsValues,
  CandidatureIdentityValues,
  CandidatureSkillsValues,
  CandidatureZoneValues,
} from "@/features/technician-workspace/schemas/candidature.schema";

export type CandidatureStep = 0 | 1 | 2 | 3 | 4;

type DraftUploadState = {
  key: string;
  pending: PendingUpload;
};

type CandidatureDraftState = {
  step: CandidatureStep;
  identity: Partial<CandidatureIdentityValues>;
  zone: Partial<CandidatureZoneValues>;
  skills: Partial<CandidatureSkillsValues>;
  documents: Partial<CandidatureDocumentsValues>;
  consentTerms: boolean;
  consentPrivacy: boolean;
  pendingUploads: DraftUploadState[];
  lastSavedAt: string | null;
  setStep: (step: CandidatureStep) => void;
  patchIdentity: (values: Partial<CandidatureIdentityValues>) => void;
  patchZone: (values: Partial<CandidatureZoneValues>) => void;
  patchSkills: (values: Partial<CandidatureSkillsValues>) => void;
  patchDocuments: (values: Partial<CandidatureDocumentsValues>) => void;
  setConsent: (terms: boolean, privacy: boolean) => void;
  rememberPendingUpload: (key: string, pending: PendingUpload) => void;
  clearPendingUpload: (key: string) => void;
  touchSaved: () => void;
  resetDraft: () => void;
};

const initialState = {
  step: 0 as CandidatureStep,
  identity: {},
  zone: { radiusKm: 10 as const },
  skills: { yearsExperience: 0 },
  documents: { identityFileIds: [], diplomaFileIds: [], portfolioFileIds: [] },
  consentTerms: false,
  consentPrivacy: false,
  pendingUploads: [] as DraftUploadState[],
  lastSavedAt: null as string | null,
};

export const useCandidatureDraftStore = create<CandidatureDraftState>()(
  persist(
    (set) => ({
      ...initialState,
      setStep: (step) => set({ step }),
      patchIdentity: (values) =>
        set((s) => ({ identity: { ...s.identity, ...values } })),
      patchZone: (values) => set((s) => ({ zone: { ...s.zone, ...values } })),
      patchSkills: (values) => set((s) => ({ skills: { ...s.skills, ...values } })),
      patchDocuments: (values) =>
        set((s) => ({ documents: { ...s.documents, ...values } })),
      setConsent: (terms, privacy) =>
        set({ consentTerms: terms, consentPrivacy: privacy }),
      rememberPendingUpload: (key, pending) =>
        set((s) => ({
          pendingUploads: [
            ...s.pendingUploads.filter((p) => p.key !== key),
            { key, pending },
          ],
        })),
      clearPendingUpload: (key) =>
        set((s) => ({
          pendingUploads: s.pendingUploads.filter((p) => p.key !== key),
        })),
      touchSaved: () => set({ lastSavedAt: new Date().toISOString() }),
      resetDraft: () => set({ ...initialState }),
    }),
    { name: "mt-technician-candidature-draft" },
  ),
);
