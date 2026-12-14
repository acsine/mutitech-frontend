import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NextIntlClientProvider } from "next-intl";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";

const replace = vi.fn();

vi.mock("@/navigation", () => ({
  usePathname: () => "/profil",
  useRouter: () => ({ replace }),
}));

vi.mock("next-intl", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next-intl")>();
  return {
    ...actual,
    useLocale: () => "fr",
  };
});

const messages = {
  Common: {
    localeGroupAria: "Langue",
    localeFr: "FR",
    localeEn: "EN",
    localeFrLabel: "Français",
    localeEnLabel: "Anglais",
  },
};

describe("LocaleSwitcher", () => {
  it("bascule vers l’anglais via router.replace", () => {
    replace.mockClear();
    render(
      <NextIntlClientProvider locale="fr" messages={messages}>
        <LocaleSwitcher />
      </NextIntlClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Anglais" }));
    expect(replace).toHaveBeenCalledWith("/profil", { locale: "en" });
  });
});