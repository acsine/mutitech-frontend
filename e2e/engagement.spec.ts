import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("F5 engagement", () => {
  test("redirige les routes protégées vers la connexion", async ({ page }) => {
    await page.goto("/messages");
    await expect(page).toHaveURL(/connexion/);
    await page.goto("/notifications");
    await expect(page).toHaveURL(/connexion/);
    await page.goto("/avis/nouveau/00000000-0000-4000-8000-000000000001");
    await expect(page).toHaveURL(/connexion/);
  });

  test("accessibilité de la page connexion après redirection", async ({ page }) => {
    await page.goto("/messages");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
