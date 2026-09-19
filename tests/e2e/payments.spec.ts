import { expect, test } from "@playwright/test";
test("checkout return waits for verified credits and supports cancellation", async ({ page }) => {
  let reads = 0;
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: true, user: { id: "account", email: "test@example.com" }, checkout: true } }));
  await page.route("**/api/checkout?*", route => { reads++; return route.fulfill({ json: { state: reads > 1 ? "credited" : "pending" } }); });
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 0, limit: 3, paidRemaining: reads > 1 ? 100 : 0, available: true, reason: null } } }));
  await page.route("**/api/react", route => route.abort());
  await page.goto("/?checkout=success&session_id=cs_test_example123456789");
  await expect(page.locator(".payment-notice")).toContainText("Confirming your purchase");
  await expect(page.locator(".payment-notice")).toContainText("100 runs have been added");
  await expect(page.locator(".run-allowance")).toContainText("100 paid runs");
  await page.getByRole("button", { name: "Dismiss purchase status" }).click();
  await expect(page.locator(".payment-notice")).toHaveCount(0);
  expect(new URL(page.url()).search).toBe("");
  await page.goto("/?checkout=cancelled");
  await expect(page.locator(".payment-notice")).toContainText("No runs were added");
});

test("dismissing a pending purchase stops polling", async ({ page }) => {
  let reads = 0;
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: true, user: { id: "account", email: "test@example.com" }, checkout: true } }));
  await page.route("**/api/checkout?*", route => { reads++; return route.fulfill({ json: { state: "pending" } }); });
  await page.route("**/api/react", route => route.abort());
  await page.goto("/?checkout=success&session_id=cs_test_example123456789");
  await expect.poll(() => reads).toBe(1);
  await page.getByRole("button", { name: "Dismiss purchase status" }).click();
  await page.waitForTimeout(2300);
  expect(reads).toBe(1);
  await expect(page.locator(".payment-notice")).toHaveCount(0);
});
