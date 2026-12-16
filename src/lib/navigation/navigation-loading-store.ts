import { create } from "zustand";

type NavigationLoadingState = {
  depth: number;
  start: () => void;
  end: () => void;
  reset: () => void;
};

/** Indicateur de chargement de page (liens, router.push, boundary loading.tsx). */
export const useNavigationLoadingStore = create<NavigationLoadingState>((set) => ({
  depth: 0,
  start: () => set((state) => ({ depth: state.depth + 1 })),
  end: () => set((state) => ({ depth: Math.max(0, state.depth - 1) })),
  reset: () => set({ depth: 0 }),
}));

export function isNavigationLoading(): boolean {
  return useNavigationLoadingStore.getState().depth > 0;
}

/**
 * Rechargement complet (cookie httpOnly, checkout externe) : allumer l’overlay
 * avant assign, sinon le loader local s’éteint pendant le trou avant déchargement.
 */
export function assignWithNavigationLoading(href: string): void {
  useNavigationLoadingStore.getState().start();
  window.location.assign(href);
}
