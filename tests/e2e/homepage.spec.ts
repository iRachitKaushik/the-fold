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

  const featured = page.locator("[data-gyros-screen]").getByRole("link", {
    name: /SpendWise.*cash and UPI/i,
  });
  await expect(featured).toBeVisible();
  await expect(featured).toBeInViewport({ ratio: 0.95 });
  await expect(featured).toHaveAttribute(
    "href", "https://spend-wise-theta-eosin.vercel.app/"
  );
  await expect(page.getByTestId("fold-initialization")).toHaveCount(0);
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

test("coding profiles appear once between Home and About", async ({ page }) => {
  const section = page.locator("#coding");
  await expect(section).toHaveCount(1);
  await expect(page.locator("#home ~ #coding ~ #about, #home ~ #coding ~ * #about")).toHaveCount(1);
  for (const href of [
    "https://codeforces.com/profile/rachitkaushik",
    "https://leetcode.com/u/iRachitKaushik/",
    "https://github.com/iRachitKaushik",
  ]) {
    await expect(section.locator('a[href="' + href + '"]')).toBeVisible();
  }
  const medium = section.getByRole("button", { name: /^Medium/ });
  await medium.press("Enter");
  await expect(medium).toHaveAttribute("aria-pressed", "true");
  await medium.press("Enter");
  await expect(medium).toHaveAttribute("aria-pressed", "false");
});
