import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import messages from "../../../../messages/fr.json";
import { useNavigationLoadingStore } from "@/lib/navigation/navigation-loading-store";
import { bffLogin } from "@/features/auth/api/auth-bff";
import { LoginScreen } from "./login-screen";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("@/features/auth/api/auth-bff", () => ({
  bffLogin: vi.fn(),
  bffOtpRequest: vi.fn(),
}));

const loginUser = {
  id: "1",
  email: "a@exemple.com",
  display_name: "Alex",
  role: "client",
  status: "active",
  verified: true,
  must_change_password: false,
  locale: "fr",
};

function renderLogin() {
  return render(
    <NextIntlClientProvider locale="fr" messages={messages}>
      <LoginScreen />
    </NextIntlClientProvider>,
  );
}

describe("LoginScreen loaders", () => {
  beforeEach(() => {
    useNavigationLoadingStore.getState().reset();
    vi.mocked(bffLogin).mockReset();
    vi.stubGlobal("location", { assign: vi.fn() });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    useNavigationLoadingStore.getState().reset();
  });

  it("garde l’overlay de navigation allumé après un login réussi", async () => {
    vi.mocked(bffLogin).mockResolvedValue({
      access_token: "t",
      refresh_token: "r",
      token_type: "Bearer",
      expires_in: 900,
      user: loginUser,
    });

    renderLogin();
    fireEvent.change(screen.getByLabelText("Adresse e-mail"), {
      target: { value: "a@exemple.com" },
    });
    fireEvent.change(screen.getByLabelText("Mot de passe"), {
      target: { value: "secret" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Se connecter$/ }));

    await waitFor(() => {
      expect(useNavigationLoadingStore.getState().depth).toBeGreaterThan(0);
    });
    expect(window.location.assign).toHaveBeenCalledWith("/accueil");
    expect(screen.getByRole("button", { name: /^Se connecter$/ })).toHaveAttribute(
      "aria-busy",
      "true",
    );
  });

  it("n’allume pas l’overlay et relâche le bouton en cas d’erreur", async () => {
    vi.mocked(bffLogin).mockRejectedValue(
      Object.assign(new Error("Identifiants incorrects."), { status: 401 }),
    );

    renderLogin();
    fireEvent.change(screen.getByLabelText("Adresse e-mail"), {
      target: { value: "a@exemple.com" },
    });
    fireEvent.change(screen.getByLabelText("Mot de passe"), {
      target: { value: "bad" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Se connecter$/ }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBeTruthy();
    });
    expect(useNavigationLoadingStore.getState().depth).toBe(0);
    expect(window.location.assign).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /^Se connecter$/ })).not.toHaveAttribute(
      "aria-busy",
    );
  });
});
