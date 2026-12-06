import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminGuard } from "./admin-guard";
import { useSessionStore } from "@/features/auth/store/session";

const messages = {
  Admin: {
    guard: {
      deniedTitle: "Accès refusé",
      deniedDescription: "Réservé",
      principalTitle: "Droit insuffisant",
      principalDescription: "Principal uniquement",
    },
  },
};

function renderGuard(ui: ReactElement) {
  return render(
    <NextIntlClientProvider locale="fr" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );
}

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));

describe("AdminGuard", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    useSessionStore.setState({
      accessToken: null,
      expiresAt: null,
      user: null,
    });
  });

  it("refuse un client", () => {
    useSessionStore.setState({
      accessToken: "t",
      expiresAt: Date.now() + 60_000,
      user: {
        id: "u1",
        role: "client",
        email: "c@example.com",
        display_name: "Client",
        status: "active",
        verified: true,
        must_change_password: false,
      },
    });
    renderGuard(
      <AdminGuard>
        <p>Secret</p>
      </AdminGuard>,
    );
    expect(screen.queryByText("Secret")).not.toBeInTheDocument();
    expect(screen.getByText(/Accès refusé/i)).toBeInTheDocument();
  });

  it("autorise un admin", () => {
    useSessionStore.setState({
      accessToken: "t",
      expiresAt: Date.now() + 60_000,
      user: {
        id: "a1",
        role: "admin_moderator",
        email: "a@example.com",
        display_name: "Admin",
        status: "active",
        verified: true,
        must_change_password: false,
      },
    });
    renderGuard(
      <AdminGuard>
        <p>Secret</p>
      </AdminGuard>,
    );
    expect(screen.getByText("Secret")).toBeInTheDocument();
  });
});
