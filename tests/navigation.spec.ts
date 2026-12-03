import { expect, test } from "@playwright/test";

test("products dropdown opens and navigates (desktop)", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop navigation");
  await page.goto("/en");
  const products = page.getByRole("button", { name: "Products" });
  await products.click();
  await expect(products).toHaveAttribute("aria-expanded", "true");
  await page
    .getByRole("link", { name: /ISG360/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/en\/isg360$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("ISG360");
});

test("dropdown closes with Escape", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop navigation");
  await page.goto("/en");
  const products = page.getByRole("button", { name: "Products" });
  await products.click();
  await page.keyboard.press("Escape");
  await expect(products).toHaveAttribute("aria-expanded", "false");
});

test("mobile menu opens and navigates", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile navigation");
  await page.goto("/en");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Technology", exact: true })
    .click();
  await expect(page).toHaveURL(/\/en\/technology$/);
});

test("language switch keeps the current page", async ({ page, isMobile }) => {
  test.skip(isMobile, "switcher is inside the mobile menu");
  await page.goto("/en/about");
  await page
    .getByRole("navigation", { name: "Language" })
    .getByRole("link", { name: "tr" })
    .click();
  await expect(page).toHaveURL(/\/tr\/about$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
});

test("platform login link is hidden when not configured", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("link", { name: "Platform Login" })).toHaveCount(0);
});

test("skip link targets main content", async ({ page }) => {
  await page.goto("/en");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute("href", "#main");
});
