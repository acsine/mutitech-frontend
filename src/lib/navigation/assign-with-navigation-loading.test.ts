import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  assignWithNavigationLoading,
  useNavigationLoadingStore,
} from "@/lib/navigation/navigation-loading-store";
import { navigateAfterAuth } from "@/features/auth/lib/navigate-after-auth";

function stubLocationAssign() {
  const assign = vi.fn();
  vi.stubGlobal("location", { assign });
  return assign;
}

describe("assignWithNavigationLoading", () => {
  beforeEach(() => {
    useNavigationLoadingStore.getState().reset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useNavigationLoadingStore.getState().reset();
  });

  it("allume l’overlay avant window.location.assign", () => {
    const assign = stubLocationAssign();
    assignWithNavigationLoading("https://checkout.example/pay");
    expect(useNavigationLoadingStore.getState().depth).toBeGreaterThan(0);
    expect(assign).toHaveBeenCalledWith("https://checkout.example/pay");
  });
});

describe("navigateAfterAuth", () => {
  beforeEach(() => {
    useNavigationLoadingStore.getState().reset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useNavigationLoadingStore.getState().reset();
  });

  it("démarre l’overlay puis assigne le chemin localisé (fr sans préfixe)", () => {
    const assign = stubLocationAssign();
    navigateAfterAuth("/accueil", "fr");
    expect(useNavigationLoadingStore.getState().depth).toBeGreaterThan(0);
    expect(assign).toHaveBeenCalledWith("/accueil");
  });

  it("préfixe la locale non par défaut", () => {
    const assign = stubLocationAssign();
    navigateAfterAuth("/accueil", "en");
    expect(assign).toHaveBeenCalledWith("/en/accueil");
    expect(useNavigationLoadingStore.getState().depth).toBeGreaterThan(0);
  });
});
