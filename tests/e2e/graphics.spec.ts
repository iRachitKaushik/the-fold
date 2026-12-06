import { test, expect } from "@playwright/test";

test("reduced-motion users receive static architecture", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto("/");

  await expect(
    page.locator('[data-render-state="fallback"] svg').first()
  ).toBeVisible();

  await expect(page.locator("canvas")).toHaveCount(0);

  await expect(
    page.getByRole("heading", { level: 1 })
  ).toBeVisible();
});
