import { test, expect } from "@playwright/test";

const preprodEnabled = process.env.E2E_PREPROD === "1";
const clientEmail = process.env.E2E_CLIENT_EMAIL;
const clientPassword = process.env.E2E_CLIENT_PASSWORD;

test.describe("preprod — backend réel", () => {
  test.skip(
    !preprodEnabled,
    "Définir E2E_PREPROD=1 pour exécuter contre la préproduction",
  );

  test("health API + accueil applicatif", async ({ request, page }) => {
    const apiBase =
      process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.E2E_API_BASE_URL;
    test.skip(!apiBase, "E2E_API_BASE_URL ou NEXT_PUBLIC_API_BASE_URL requis");

    const health = await request.get(`${apiBase}/api/v1/health/live`);
    expect(health.ok()).toBeTruthy();

    await page.goto("/accueil");
    await expect(page.getByRole("heading", { name: /dépannage/i })).toBeVisible();
  });

  test("connexion client et accès profil", async ({ page }) => {
    test.skip(
      !clientEmail || !clientPassword,
      "E2E_CLIENT_EMAIL et E2E_CLIENT_PASSWORD requis",
    );

    await page.goto("/connexion");
    await page.getByLabel(/Adresse e-mail/i).fill(clientEmail!);
    await page
      .getByLabel(/^Mot de passe$/i)
      .first()
      .fill(clientPassword!);
    await page.getByRole("button", { name: /Se connecter/i }).click();
    await expect(page).toHaveURL(/profil|demandes|accueil/, { timeout: 30_000 });

    await page.goto("/profil");
    await expect(page.getByRole("heading", { name: /profil|compte/i })).toBeVisible({
      timeout: 15_000,
    });
  });
});
