import { test, expect } from "@playwright/test";

/**
 * Vérifie qu'aucun jeton d'accès n'est persisté dans le stockage navigateur (F-002).
 * Les seules clés autorisées : identifiant appareil et consentement push.
 */
const ALLOWED_LOCAL_STORAGE_KEYS = new Set([
  "mt_device_id",
  "mt_push_consent",
  "mt_declaration_draft",
  "mt-declaration-pending",
  "mt-technician-geo-preferences",
  "mt-technician-candidature-draft",
]);

test("localStorage ne contient pas de JWT après visite connexion", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByLabel(/Adresse e-mail/i).fill("audit@exemple.com");
  await page
    .getByLabel(/^Mot de passe$/i)
    .first()
    .fill("Motdepasse1!");
  await page.getByRole("button", { name: /Se connecter/i }).click();
  await page.waitForTimeout(2_000);

  const storage = await page.evaluate(() => {
    const entries: { key: string; value: string }[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key) {
        entries.push({ key, value: window.localStorage.getItem(key) ?? "" });
      }
    }
    return entries;
  });

  for (const { key, value } of storage) {
    if (!ALLOWED_LOCAL_STORAGE_KEYS.has(key)) {
      expect(value, `clé inattendue : ${key}`).not.toMatch(
        /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/,
      );
    }
    expect(key.toLowerCase()).not.toMatch(/token|refresh|access|session/);
  }

  const sessionKeys = await page.evaluate(() => Object.keys(window.sessionStorage));
  expect(sessionKeys.filter((k) => /token|jwt|access|refresh/i.test(k))).toEqual([]);
});
