import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const route = "/prototype/gyros";

test("portfolio accessibility audit", async ({ page }) => {
  await page.emulateMedia({
    reducedMotion: "reduce",
  });

  await page.goto(route);

  const results = await new AxeBuilder({ page })
    .analyze();

  expect(results.violations).toEqual([]);
});

test("portfolio has no hydration errors", async ({ page }) => {
  const errors: string[] = [];

  page.on("console", message => {
    if (
      message.type() === "error" &&
      /hydrat|server rendered HTML/i.test(message.text())
    ) {
      errors.push(message.text());
    }
  });

  await page.goto(route);

  await expect(
    page.getByTestId("fold-initialization")
  ).toBeHidden({ timeout: 15000 });

  expect(errors).toEqual([]);
});

test("Cognivary remains private", async ({ page }) => {
  await page.emulateMedia({
    reducedMotion: "reduce",
  });

  await page.goto(route);

  await expect(
    page.locator("#cognivary")
  ).toContainText("In progress");

  await expect(
    page.locator("#cognivary").getByRole("link")
  ).toHaveCount(0);

  await expect(
    page.locator("#cognivary").getByRole("button")
  ).toHaveCount(0);
});

test("reload returns to the hero", async ({ page }) => {
  await page.emulateMedia({
    reducedMotion: "no-preference",
  });

  await page.goto(route);

  const loader = page.getByTestId("fold-initialization");

  await expect(loader).toBeHidden({
    timeout: 15000,
  });

  await page.locator("#contact")
    .scrollIntoViewIfNeeded();

  await page.reload();

  await expect(loader).toBeHidden({
    timeout: 15000,
  });

  await expect.poll(
    () => page.evaluate(() => window.scrollY)
  ).toBeLessThanOrEqual(2);
});

test("professional contact links exist", async ({ page }) => {
  await page.emulateMedia({
    reducedMotion: "reduce",
  });

  await page.goto(route);

  const contact = page.locator("#contact");

  await expect(
    contact.getByRole("link", {
      name: /Email/,
    })
  ).toHaveAttribute("href", /^mailto:/);

  await expect(
    contact.getByRole("link", {
      name: /GitHub/,
    })
  ).toHaveAttribute("href", /github\.com/);

  await expect(
    contact.getByRole("link", {
      name: /LinkedIn/,
    })
  ).toHaveAttribute("href", /linkedin\.com/);
});
