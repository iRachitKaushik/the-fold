import { test, expect } from "@playwright/test";

test("homepage displays professional identity", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/Independent Builder/);

  await expect(
    page.getByRole("heading", { level: 1 })
  ).toContainText(/RACHIT\s*KAUSHIK/);

  await expect(
    page.getByText("Independent Builder.", { exact: true })
  ).toBeVisible();
});

test("work navigation functions correctly", async ({ page }) => {
  await page.goto("/");

  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Work", exact: true })
    .click();

  await expect(page).toHaveURL(/#work$/);

  await expect(
    page.getByRole("heading", { name: "Selected systems." })
  ).toBeVisible();
});

test("projects are displayed", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "SpendWise" })
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Cognivary" })
  ).toBeVisible();
});

test("page has no horizontal overflow", async ({ page }) => {
  await page.goto("/");

  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth >
      window.innerWidth + 1;
  });

  expect(overflow).toBe(false);
});

test("keyboard navigation exposes skip link", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");

  await expect(
    page.getByRole("link", { name: "Skip to content" })
  ).toBeFocused();
});
