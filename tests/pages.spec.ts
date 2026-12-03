import { expect, test, type ConsoleMessage } from "@playwright/test";

const PAGES = [
  "",
  "/drone-systems",
  "/isg360",
  "/technology",
  "/industries",
  "/research-development",
  "/about",
  "/contact",
];
const LOCALES = ["en", "tr"] as const;

// Known third-party deprecation notice from React Three Fiber's internal THREE.Clock.
const IGNORED = [/THREE\.Clock/, /Download the React DevTools/];

for (const locale of LOCALES) {
  for (const path of PAGES) {
    test(`${locale}${path || "/"} renders without console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (msg: ConsoleMessage) => {
        if (msg.type() === "error" && !IGNORED.some((r) => r.test(msg.text())))
          errors.push(msg.text());
      });
      page.on("pageerror", (err) => errors.push(err.message));

      const res = await page.goto(`/${locale}${path}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toBeVisible();

      // Metadata essentials
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        new RegExp(`/${locale}${path}$`),
      );
      await expect(page.locator('link[rel="alternate"][hreflang="tr"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);

      await page.mouse.wheel(0, 2500);
      await page.waitForTimeout(600);
      expect(errors).toEqual([]);
    });
  }
}

test("root redirects to a locale", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/(en|tr)$/);
});

test("unknown route shows localized 404", async ({ page }) => {
  const res = await page.goto("/en/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Signal lost.");
});

test("organization structured data is present and truthful", async ({ page }) => {
  await page.goto("/en");
  const json = await page.locator('script[type="application/ld+json"]').first().textContent();
  const data = JSON.parse(json ?? "{}");
  expect(data["@type"]).toBe("Organization");
  expect(data.name).toBe("WIDDEI");
  expect(data.address).toBeUndefined();
  expect(data.foundingDate).toBeUndefined();
  expect(data.sameAs).toBeUndefined();
});

test("sitemap and robots are served", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  const body = await sitemap.text();
  expect(body).toContain("/en/drone-systems");
  expect(body).toContain("/tr/isg360");
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap:");
});
