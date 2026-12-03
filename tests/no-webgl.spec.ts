import { expect, test } from "@playwright/test";

// Launch Chromium with WebGL disabled for this file (forces a dedicated worker).
test.use({ launchOptions: { args: ["--disable-webgl", "--disable-webgl2", "--disable-3d-apis"] } });

test("home shows static 3D fallback and no page errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/en");
  await expect(page.getByText(/Interactive 3D view is unavailable/).first()).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
});
