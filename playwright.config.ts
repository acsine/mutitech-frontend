import { defineConfig, devices } from "@playwright/test";

const preprodBase =
  process.env.E2E_PREPROD_APP_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Pixel 5"] },
      testIgnore: /preprod\.spec\.ts$/,
    },
    ...(process.env.E2E_PREPROD === "1" && preprodBase
      ? [
          {
            name: "preprod",
            use: {
              ...devices["Pixel 5"],
              baseURL: preprodBase,
            },
            testMatch: /preprod\.spec\.ts$/,
          },
        ]
      : []),
  ],
  webServer:
    process.env.E2E_PREPROD === "1"
      ? undefined
      : {
          command: "npm run dev",
          url: "http://127.0.0.1:3000",
          reuseExistingServer: !process.env.CI,
        },
});
