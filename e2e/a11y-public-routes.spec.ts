import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/** Parcours publics accessibles sans session — couverture axe Phase F7. */
const PUBLIC_ROUTES = [
  "/bienvenue",
  "/accueil",
  "/connexion",
  "/inscription",
  "/mot-de-passe-oublie",
  "/declarer",
  "/techniciens",
  "/reinitialiser-mot-de-passe",
] as const;

for (const path of PUBLIC_ROUTES) {
  test(`axe — route publique ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("body")).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
