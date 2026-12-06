import { test, expect } from "@playwright/test";

/**
 * Parcours clés : structure sémantique et annonces d’erreur (lecteur d’écran).
 * Complète axe (contraste, noms) par les rôles attendus en usage réel.
 */
test.describe("lecteur d'écran — parcours clés", () => {
  test("connexion : erreur annoncée via role=alert", async ({ page }) => {
    await page.goto("/connexion");
    await page.getByLabel(/Adresse e-mail/i).fill("lecteur@exemple.com");
    await page
      .getByLabel(/^Mot de passe$/i)
      .first()
      .fill("Motdepasse1!");
    await page.getByRole("button", { name: /Se connecter/i }).click();
    const alert = page.getByRole("alert");
    await expect(alert).toBeVisible({ timeout: 15_000 });
    await expect(alert).toContainText(/incorrect|erreur|joindre/i);
  });

  test("inscription : titres hiérarchisés", async ({ page }) => {
    await page.goto("/inscription");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("déclaration : étape avec navigation principale", async ({ page }) => {
    await page.goto("/declarer");
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
