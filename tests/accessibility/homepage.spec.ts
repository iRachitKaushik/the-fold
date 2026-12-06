import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("homepage passes automated accessibility checks", async ({ page }) => {
  await page.emulateMedia({
    reducedMotion: "no-preference",
  });

  await page.goto("/");

  await expect(
    page.getByTestId("fold-initialization")
  ).toBeHidden({ timeout: 15000 });

  const results = await new AxeBuilder({ page })
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22aa",
    ])
    .analyze();

  expect(results.violations).toEqual([]);
});
