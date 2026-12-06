import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const cookie = {
  name: process.env.AUTH_REFRESH_COOKIE_NAME ?? "mt_refresh",
  value: "test-session",
  domain: "127.0.0.1",
  path: "/",
};

test.describe("Parcours technicien F3", () => {
  test("redirige vers la connexion sans session", async ({ page }) => {
    await page.goto("/technicien/statut");
    await expect(page).toHaveURL(/connexion/);
  });

  test("brouillon candidature — stepper visible", async ({ page, context }) => {
    await context.addCookies([cookie]);
    await page.route("**/api/v1/me/technician", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          user_id: "tech-1",
          status: "draft",
          refusal_reason: null,
          display_name: "Technicien Démo",
          bio: null,
          photo_file_id: null,
          city_id: "douala",
          years_experience: 2,
          average_rating: 0,
          submitted_at: null,
          validated_at: null,
        }),
      });
    });
    await page.route("**/api/v1/admin/cities", async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify([{ id: "douala", name: "Douala", active: true }]),
      });
    });
    await page.goto("/technicien/candidature");
    await expect(
      page.getByRole("heading", { name: /Candidature technicien/i }),
    ).toBeVisible();
    await expect(page.getByText("Identité")).toBeVisible();
  });

  test("demandes proches — masquage téléphone (devis non accepté)", async ({
    page,
    context,
  }) => {
    await context.addCookies([cookie]);
    await page.route("**/api/v1/me/technician", async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({
          user_id: "tech-1",
          status: "validated",
          refusal_reason: null,
          display_name: "Validé",
          bio: null,
          photo_file_id: null,
          city_id: "douala",
          years_experience: 5,
          average_rating: 4.5,
          submitted_at: "2026-01-01T00:00:00Z",
          validated_at: "2026-01-02T00:00:00Z",
        }),
      });
    });
    await page.route("**/api/v1/requests/nearby**", async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify([
          {
            request_id: "req-1",
            specialty_id: "plomberie",
            urgency: "high",
            status: "open",
            distance_m: 1200,
            estimated_minutes: 8,
            location: { latitude: 4.05, longitude: 9.7, obfuscated: true },
          },
        ]),
      });
    });
    await page.addInitScript(() => {
      window.navigator.geolocation.getCurrentPosition = (success) =>
        success({
          coords: { latitude: 4.04, longitude: 9.71, accuracy: 1 },
          timestamp: Date.now(),
        } as GeolocationPosition);
    });
    await page.goto("/technicien/demandes-proches");
    await expect(page.getByText(/Position approximative/i)).toBeVisible();
    const a11y = await new AxeBuilder({ page }).analyze();
    expect(a11y.violations).toEqual([]);
  });

  test("refus puis correction — CTA dossier", async ({ page, context }) => {
    await context.addCookies([cookie]);
    await page.route("**/api/v1/me/technician", async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({
          user_id: "tech-1",
          status: "refused",
          refusal_reason: "Photo illisible",
          display_name: "Technicien",
          bio: null,
          photo_file_id: null,
          city_id: "douala",
          years_experience: 1,
          average_rating: 0,
          submitted_at: "2026-01-01T00:00:00Z",
          validated_at: null,
        }),
      });
    });
    await page.goto("/technicien/statut");
    await expect(page.getByText("Photo illisible")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Corriger et renvoyer/i }),
    ).toBeVisible();
  });
});
