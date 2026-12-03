import { expect, test } from "@playwright/test";

test("reduced motion collapses long pinned scroll sections", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const height = await page
    .locator("#inspection")
    .evaluate((el) => el.getBoundingClientRect().height);
  const vh = await page.evaluate(() => window.innerHeight);
  expect(height).toBeLessThan(vh * 1.5);
});
