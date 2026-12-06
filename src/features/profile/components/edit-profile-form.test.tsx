import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import messages from "../../../../messages/fr.json";
import type { UserProfile } from "@/features/profile/api/parse";
import { ToastProvider } from "@/components/ui/toast";
import { EditProfileForm } from "./edit-profile-form";

vi.mock("@/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("@/features/profile/hooks/use-cities-query", () => ({
  useCitiesQuery: () => ({ data: [], isLoading: false }),
}));

vi.mock("@/features/profile/hooks/use-update-profile-mutation", () => ({
  useUpdateProfileMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock("@/features/profile/hooks/use-upload-avatar", () => ({
  useUploadAvatarMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock("@/features/profile/hooks/use-technician-photo", () => ({
  useTechnicianProfileQuery: () => ({ data: null }),
  usePatchTechnicianPhotoMutation: () => ({ mutateAsync: vi.fn() }),
}));

vi.mock("@/features/profile/hooks/use-signed-avatar-url", () => ({
  useSignedAvatarUrl: () => ({ data: null }),
}));

const profile: UserProfile = {
  id: "u1",
  email: "a@ex.com",
  display_name: "Alex",
  city: "Yaoundé",
  district: "Bastos, camp",
  role: "client",
  status: "active",
  technician_verified: false,
  locale: "fr",
  created_at: "2026-01-01T00:00:00Z",
};

function renderForm() {
  const qc = new QueryClient();
  return render(
    <NextIntlClientProvider locale="fr" messages={messages}>
      <QueryClientProvider client={qc}>
        <ToastProvider>
          <EditProfileForm profile={profile} />
        </ToastProvider>
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );
}

describe("EditProfileForm", () => {
  it("affiche le compteur de caractères du nom", async () => {
    renderForm();
    expect(screen.getByText(/0 \/ 100|4 \/ 100/)).toBeTruthy();
    const input = screen.getByLabelText(/Nom complet/i);
    fireEvent.change(input, { target: { value: "Alexandre Martin" } });
    expect(screen.getByText("16 / 100")).toBeTruthy();
  });

  it("n'a pas de violations axe majeures sur le formulaire", async () => {
    const { container } = renderForm();
    const results = await axe(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
