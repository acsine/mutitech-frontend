import { test, expect } from "@playwright/test";

test.describe("navigation clavier — parcours publics clés", () => {
  test("connexion : focus visible et soumission via Entrée", async ({ page }) => {
    await page.goto("/connexion");
    await page.keyboard.press("Tab");
    const tag = await page.evaluate(() => document.activeElement?.tagName ?? "");
    expect(tag.length).toBeGreaterThan(0);

    const email = page.getByLabel(/Adresse e-mail/i);
    await email.focus();
    await email.fill("clavier@exemple.com");
    await page
      .getByLabel(/^Mot de passe$/i)
      .first()
      .fill("Motdepasse1!");
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("alert").or(page.getByText(/invalide|incorrect|erreur/i)),
    ).toBeVisible({
      timeout: 15_000,
    });
  });

  test("accueil : lien principal atteignable au clavier", async ({ page }) => {
    await page.goto("/accueil");
    let foundDeclare = false;
    for (let i = 0; i < 30; i += 1) {
      await page.keyboard.press("Tab");
      const focusText = await page
        .locator(":focus")
        .innerText()
        .catch(() => "");
      if (/Déclarer une panne/i.test(focusText)) {
        foundDeclare = true;
        break;
      }
    }
    expect(foundDeclare).toBe(true);
  });

  test("landmarks ARIA — accueil", async ({ page }) => {
    await page.goto("/accueil");
    await expect(page.getByRole("main")).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: /Navigation principale/i }),
    ).toBeVisible();
  });
});
