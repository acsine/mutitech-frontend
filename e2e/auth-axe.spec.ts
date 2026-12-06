import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const publicScreens = [
  "/bienvenue",
  "/connexion",
  "/inscription",
  "/mot-de-passe-oublie",
];

for (const path of publicScreens) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("parcours inscription (mock API) → vérification", async ({ page }) => {
  await page.route("**/api/auth/register", async (route) => {
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        user_id: "u-1",
        status: "pending_verification",
        otp: { expires_in: 300, resend_after: 60, max_attempts: 3 },
      }),
    });
  });

  await page.goto("/inscription");
  await page.getByLabel(/Nom ou pseudonyme/i).fill("Test User");
  await page.getByLabel(/Adresse e-mail/i).fill("test@gmail.com");
  await page.getByLabel(/Téléphone/i).fill("+237650000001");
  await page.getByLabel(/Quartier/i).selectOption("Akwa");
  await page
    .getByLabel(/^Mot de passe$/i)
    .first()
    .fill("Str0ngPass!");
  await page.getByLabel(/Confirmer le mot de passe/i).fill("Str0ngPass!");
  await page.locator('input[type="checkbox"]').nth(0).check();
  await page.locator('input[type="checkbox"]').nth(1).check();
  await page.getByRole("button", { name: /Créer mon compte/i }).click();
  await expect(page).toHaveURL(/verification-email/);
});
