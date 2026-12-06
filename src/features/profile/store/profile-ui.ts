import { create } from "zustand";

type ProfileUiState = {
  /** Photo choisie mais pas encore liée au profil technicien. */
  pendingAvatarFileId: string | null;
  pendingAvatarPreviewUrl: string | null;
  setPendingAvatar: (fileId: string, previewUrl: string) => void;
  clearPendingAvatar: () => void;
};

/** État UI du profil (brouillons non persistés). */
export const useProfileUiStore = create<ProfileUiState>((set) => ({
  pendingAvatarFileId: null,
  pendingAvatarPreviewUrl: null,
  setPendingAvatar: (fileId, previewUrl) =>
    set({ pendingAvatarFileId: fileId, pendingAvatarPreviewUrl: previewUrl }),
  clearPendingAvatar: () =>
    set({ pendingAvatarFileId: null, pendingAvatarPreviewUrl: null }),
}));
