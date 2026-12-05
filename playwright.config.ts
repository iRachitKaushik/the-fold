import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",

  testMatch: [
    "**/e2e/**/*.spec.ts",
    "**/accessibility/**/*.spec.ts",
  ],

  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 2,

  reporter: "list",

  use: {
    baseURL: "http://localhost:3102",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },

  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
    },
  ],

  webServer: {
    command: "npm run start -- --port 3102",
    url: "http://localhost:3102",
    reuseExistingServer: false,
    timeout: 120000,
  },
});
