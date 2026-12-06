import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Profil (routes protégées)", () => {
  test("redirige vers la connexion sans session", async ({ page }) => {
    await page.goto("/profil");
    await expect(page).toHaveURL(/auth\/login|connexion/);
  });

  test("page modifier — accessibilité statique du shell", async ({ page }) => {
    await page.route("**/api/v1/users/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "u1",
          email: "demo@multitech.test",
          display_name: "Démo",
          city: "Yaoundé",
          district: "Bastos",
          role: "client",
          status: "active",
          technician_verified: false,
          locale: "fr",
          created_at: "2026-01-01T00:00:00Z",
        }),
      });
    });

    await page.context().addCookies([
      {
        name: process.env.AUTH_REFRESH_COOKIE_NAME ?? "mt_refresh",
        value: "test-session",
        domain: "127.0.0.1",
        path: "/",
      },
    ]);

    await page.goto("/profil/modifier");
    const accessibility = await new AxeBuilder({ page }).analyze();
    expect(accessibility.violations).toEqual([]);
  });
});
