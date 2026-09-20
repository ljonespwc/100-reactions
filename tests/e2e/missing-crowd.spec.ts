import { expect, test } from "@playwright/test";

test("missing shared crowds retain a real 404 without development timing errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  for (let visit = 0; visit < 3; visit++) {
    const response = visit === 0
      ? await page.goto("/s/00000000000000000000000000000000")
      : await page.reload();
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "This crowd couldn’t be found." })).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
    await page.getByRole("link", { name: "Create your own 100 reactions", exact: true }).click();
    await expect(page.getByRole("heading", { name: "What just happened?" })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("heading", { name: "This crowd couldn’t be found." })).toBeVisible();
  }
  expect(errors).toEqual([]);
});
