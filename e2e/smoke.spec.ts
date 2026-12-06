import { test, expect } from "@playwright/test";

test("page d'accueil", async ({ page }) => {
  await page.goto("/accueil");
  await expect(page.getByRole("heading", { name: /dépannage/i })).toBeVisible();
});
