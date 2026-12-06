import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const cookie = {
  name: process.env.AUTH_REFRESH_COOKIE_NAME ?? "mt_refresh",
  value: "test-session",
  domain: "127.0.0.1",
  path: "/",
};

test.describe("Parcours administrateur F6", () => {
  test("redirige vers la connexion sans session", async ({ page }) => {
    await page.goto("/admin/candidatures");
    await expect(page).toHaveURL(/connexion/);
  });

  test("validation technicien — motif obligatoire", async ({ page, context }) => {
    await context.addCookies([cookie]);
    await page.route("**/api/auth/refresh", async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({
          access_token: "token",
          expires_in: 900,
          user: {
            id: "admin-1",
            email: "admin@example.com",
            display_name: "Carine",
            role: "admin_moderator",
            technician_verified: false,
          },
        }),
      });
    });
    await page.route("**/api/v1/admin/candidatures**", async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({
          items: [
            {
              user_id: "tech-1",
              status: "pending",
              refusal_reason: null,
              display_name: "Brice Électricité",
              bio: null,
              photo_file_id: "photo-1",
              city_id: "douala",
              years_experience: 4,
              average_rating: 0,
              submitted_at: "2026-11-01T10:00:00Z",
              validated_at: null,
            },
          ],
          has_more: false,
          next_cursor: null,
        }),
      });
    });
    await page.route("**/api/v1/admin/files/**/signed-url", async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({ url: "https://cdn.example/photo-1.jpg" }),
      });
    });
    await page.route("**/api/v1/admin/candidatures/tech-1/decision", async (route) => {
      if (route.request().method() === "POST") {
        const body = route.request().postDataJSON() as { reason?: string };
        expect((body.reason ?? "").length).toBeGreaterThanOrEqual(3);
        await route.fulfill({ status: 200, body: "{}" });
      }
    });
    await page.goto("/admin/candidatures/tech-1");
    await expect(
      page.getByRole("heading", { name: /Brice Électricité/i }),
    ).toBeVisible();
    await page.getByLabel(/Motif/i).fill("ab");
    await page.getByRole("button", { name: /Enregistrer la décision/i }).click();
    await expect(page.getByText(/3 caractères/i)).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
