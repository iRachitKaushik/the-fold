import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

const viewports = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 844, height: 390 },
];

for (const viewport of viewports) {
  test(
    `portfolio fits ${viewport.width}x${viewport.height}`,
    async ({ page }) => {
      await page.setViewportSize(viewport);

      await page.goto("/prototype/gyros");

      await expect(
        page.getByRole("heading", {
          name: "Rachit Kaushik",
          exact: true,
        })
      ).toBeVisible();

      const overflow = await page.evaluate(() =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
      );

      expect(overflow).toBeLessThanOrEqual(1);

      for (const id of [
        "about",
        "work",
        "projects",
        "learning",
        "contact",
      ]) {
        await expect(
          page.locator(`#${id}`)
        ).toBeAttached();
      }
    }
  );
}

test("mobile navigation opens Contact", async ({ page }) => {
  await page.setViewportSize({
    width: 390,
    height: 844,
  });

  await page.goto("/prototype/gyros");

  const nav = page.getByRole("navigation", {
    name: "Portfolio navigation",
  });

  await nav.getByRole("button", {
    name: "MENU +",
    exact: true,
  }).click();

  await nav.getByRole("link", {
    name: "Contact",
    exact: true,
  }).click();

  await expect(
    page.locator("#contact")
  ).toBeInViewport();
});

test("project overlay stays on the same page", async ({ page }) => {
  await page.setViewportSize({
    width: 390,
    height: 844,
  });

  await page.goto("/prototype/gyros");

  const project = page.locator("#work")
    .getByRole("button", { name: /SpendWise/ });

  await project.scrollIntoViewIfNeeded();

  const before = await page.evaluate(() => window.scrollY);
  const url = page.url();

  await project.click();

  const dialog = page.getByRole("dialog");

  await expect(dialog).toBeVisible();

  await expect(
    dialog.getByRole("link", {
      name: /VISIT LIVE PROJECT/,
    })
  ).toBeVisible();

  expect(page.url()).toBe(url);

  await dialog.getByRole("button", {
    name: "CLOSE ×",
    exact: true,
  }).click();

  await expect(dialog).not.toBeVisible();

  await expect.poll(async () => {
    return Math.abs(
      await page.evaluate(() => window.scrollY) - before
    );
  }).toBeLessThanOrEqual(4);
});
