import { expect, test } from "@playwright/test";

test("ISG360 demo is labelled and switches modules", async ({ page }) => {
  await page.goto("/en/isg360");
  const demo = page.locator("#demo");
  await demo.scrollIntoViewIfNeeded();
  await expect(demo.getByText("Interactive Technology Demonstration").first()).toBeVisible();
  await expect(demo.getByText(/not a live AI model/)).toBeVisible();

  await demo.getByRole("button", { name: "Helmet detection" }).click();
  await expect(demo.getByRole("button", { name: "Helmet detection" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(demo.getByText("Hard hat not detected")).toBeVisible();
  await expect(demo.getByText("Possible liquid leakage")).toHaveCount(0);
});

test("platform preview tabs work and data is marked representative", async ({ page }) => {
  await page.goto("/en/isg360");
  const panel = page.locator("#panel");
  await panel.scrollIntoViewIfNeeded();
  await expect(panel.getByText(/Representative data/).first()).toBeVisible();
  await panel.getByRole("tab", { name: "Events" }).click();
  await expect(panel.getByRole("tabpanel")).toContainText("Event history");
});

test("ecosystem nodes are keyboard selectable", async ({ page }) => {
  await page.goto("/en/technology");
  const section = page.locator("#architecture");
  await section.scrollIntoViewIfNeeded();
  // Only the layout for the current viewport is in the accessibility tree.
  const node = section.getByRole("button", { name: "Edge AI" });
  await node.focus();
  await page.keyboard.press("Enter");
  await expect(section.getByRole("heading", { name: "Edge AI", level: 3 })).toBeVisible();
});
