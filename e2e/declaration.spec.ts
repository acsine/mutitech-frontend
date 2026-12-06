import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("déclaration invitée", () => {
  test("parcours accueil → déclarer (accessibilité axe)", async ({ page }) => {
    await page.goto("/accueil");
    await expect(
      page.getByRole("button", { name: /Déclarer une panne/i }),
    ).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);

    await page.getByRole("button", { name: /Déclarer une panne/i }).click();
    await expect(
      page.getByRole("heading", { name: /Déclarer une panne/i }),
    ).toBeVisible();
  });
});
