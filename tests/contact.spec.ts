import { expect, test } from "@playwright/test";

test.describe("contact form (no delivery configured)", () => {
  test("shows integration notice up front", async ({ page }) => {
    await page.goto("/en/contact");
    await expect(page.getByText(/Online form delivery is not configured yet/)).toBeVisible();
  });

  test("server-side validation reports field errors", async ({ page }) => {
    await page.goto("/en/contact");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Please enter your name.")).toBeVisible();
    await expect(page.getByText("Please write at least 20 characters.")).toBeVisible();
  });

  test("rejects free-mail addresses as corporate email", async ({ page }) => {
    await page.goto("/en/contact");
    await page.getByLabel("Corporate email").fill("someone@gmail.com");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Please use your corporate email address.")).toBeVisible();
  });

  test("valid submission is NOT reported as sent", async ({ page }) => {
    await page.goto("/en/contact?intent=pilot");
    await expect(page.getByLabel("Interested product")).toHaveValue("pilot");
    await page.getByLabel("Name").fill("Test Engineer");
    await page.getByLabel("Company").fill("Example Industrial Ltd.");
    await page.getByLabel("Corporate email").fill("engineer@example-industrial.test");
    await page.getByLabel("Industry").selectOption("manufacturing");
    await page.getByLabel("Message").fill("We would like to learn more about pilot opportunities.");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText(/was NOT sent/)).toBeVisible();
    await expect(page.getByText(/has been delivered/)).toHaveCount(0);
  });
});
