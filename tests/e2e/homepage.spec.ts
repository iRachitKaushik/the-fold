import { readFile } from "node:fs/promises";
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
    page.locator("#mentrith")
  ).toContainText("Mentrith");

  await expect(
    page.locator("#mentrith")
  ).toContainText("In development");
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

test("resume download includes the public projects and profile links", async ({ page }) => {
  const button = page.getByRole("button", { name: /Download résumé/ });
  await expect(button).toBeVisible();
  const pending = page.waitForEvent("download");
  await button.press("Enter");
  const download = await pending;
  expect(download.suggestedFilename()).toBe("Rachit-Kaushik-Resume.html");
  const html = await readFile(await download.path() as string, "utf8");
  expect(html).toContain("Rachit Kaushik");
  expect(html).toContain("Mentrith");
  expect(html).toContain("SpendWise");
  expect(html).toContain("https://codeforces.com/profile/rachitkaushik");
});

test("coding precedes About and both search strategies reach the target", async ({ page }) => {
  await expect(page.locator("#home ~ #coding ~ #about, #home ~ #coding ~ * #about")).toHaveCount(1);
  const lab = page.locator("#lab");
  const finish = lab.getByRole("button", { name: "Show result" });
  await finish.press("Enter");
  await expect(lab.locator("output")).toHaveText("Step 5 · Found 27");
  await lab.getByRole("button", { name: "Linear" }).press("Enter");
  await finish.press("Enter");
  await expect(lab.locator("output")).toHaveText("Step 27 · Found 27");
});
