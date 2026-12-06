import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({
    reducedMotion: "reduce",
  });

  await page.goto("/");
});

test("homepage displays professional identity", async ({ page }) => {
  await expect(page).toHaveTitle(/Independent Builder/i);

  await expect(
    page.getByRole("heading", { level: 1 })
  ).toContainText(/Rachit\s*Kaushik/i);

  await expect(
    page.locator("[data-gyros-screen]")
      .getByText("Aspiring AI Engineer", {
        exact: true,
      })
  ).toBeVisible();
});

test("work navigation functions correctly", async ({ page }) => {
  const nav = page.getByRole("navigation");

  const work = nav.getByRole("link", {
    name: "Work",
    exact: true,
  }).or(
    nav.getByRole("button", {
      name: "Work",
      exact: true,
    })
  );

  if (!(await work.isVisible())) {
    await nav.getByRole("button", {
      name: /menu|navigation/i,
    }).click();
  }

  await work.click();

  await expect.poll(
    () => page.locator("#work").evaluate(element => {
      const rect = element.getBoundingClientRect();

      return rect.top <= window.innerHeight * 0.5 &&
        rect.bottom >= window.innerHeight * 0.3;
    }),
    { timeout: 10000 }
  ).toBe(true);
});

test("projects are displayed", async ({ page }) => {
  await expect(
    page.locator("#projects")
      .getByRole("heading", {
        name: "SpendWise",
      })
  ).toBeVisible();

  await expect(
    page.locator("#cognivary")
  ).toContainText("Cognivary");

  await expect(
    page.locator("#cognivary")
  ).toContainText("In progress");
});

test("page has no horizontal overflow", async ({ page }) => {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth >
      window.innerWidth + 1;
  });

  expect(overflow).toBe(false);
});

test("keyboard navigation exposes skip link", async ({ page }) => {
  await page.keyboard.press("Tab");

  await expect(
    page.getByRole("link", {
      name: "Skip to content",
    })
  ).toBeFocused();

  await page.keyboard.press("Enter");

  await expect(
    page.locator("#about")
  ).toBeFocused();
});
