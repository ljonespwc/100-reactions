import { expect, test } from "@playwright/test";
test("checkout return waits for verified credits and supports cancellation", async ({ page }) => {
  let reads = 0;
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: true, user: { id: "account", email: "test@example.com" }, checkout: true } }));
  await page.route("**/api/checkout?*", route => { reads++; return route.fulfill({ json: { state: reads > 1 ? "credited" : "pending" } }); });
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 0, limit: 3, paidRemaining: reads > 1 ? 100 : 0, available: true, reason: null } } }));
  await page.route("**/api/react", route => route.abort());
  await page.goto("/?checkout=success&session_id=cs_test_example123456789");
  await expect(page.locator(".payment-notice")).toContainText("Confirming your purchase");
  await expect(page.locator(".payment-notice")).toContainText("100 runs added to your account.");
  await expect(page.locator(".run-allowance")).toContainText("100 paid runs");
  await page.getByRole("button", { name: "Dismiss purchase status" }).click();
  await expect(page.locator(".payment-notice")).toHaveCount(0);
  expect(new URL(page.url()).search).toBe("");
  await page.goto("/?checkout=cancelled");
  await expect(page.locator(".payment-notice")).toContainText("No runs were added");
  await expect(page.locator(".payment-notice").getByRole("button")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Dismiss purchase status" })).toHaveText("×");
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


test("local offer opens sandbox checkout and verifies its return without sign-in", async ({ page }) => {
  let calls = 0, reads = 0;
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: false, user: null, localCheckout: true } }));
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 0, limit: 3, available: true, reason: null, localUnlimited: true } } }));
  await page.route("**/api/react", route => route.abort());
  await page.route("**/api/dev/checkout", route => { calls++; return route.fulfill({ json: { url: "https://checkout.stripe.com/c/pay/cs_test_localfixture12345" } }); });
  await page.route("https://checkout.stripe.com/**", route => route.fulfill({ contentType: "text/html", body: "<h1>Sandbox checkout fixture</h1>" }));
  await page.route("**/api/dev/checkout?*", route => { reads++; return route.fulfill({ json: { state: "test_complete" } }); });
  await page.goto("/");
  await page.getByRole("button", { name: "Preview payment modal" }).click();
  await expect(page.locator(".checkout-note")).toContainText("Test only — no charge or live credits");
  await page.getByRole("button", { name: "Try Stripe test checkout" }).click();
  await expect(page.getByRole("heading", { name: "Sandbox checkout fixture" })).toBeVisible();
  expect(calls).toBe(1);
  await page.goto("/?checkout=test-success&session_id=cs_test_localfixture12345");
  await expect(page.locator(".payment-notice")).toContainText("Test checkout complete");
  await expect(page.locator(".payment-notice")).toContainText("No money was charged");
  await expect(page.locator(".payment-notice").getByRole("button", { name: "Sign in" })).toHaveCount(0);
  expect(reads).toBe(1);
  await page.getByRole("button", { name: "Dismiss purchase status" }).click();
  expect(new URL(page.url()).search).toBe("");
  await page.goto("/?checkout=test-cancelled");
  await expect(page.locator(".payment-notice")).toContainText("No runs were added");
  await expect(page.locator(".payment-notice").getByRole("button")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Dismiss purchase status" })).toHaveText("×");
  expect(reads).toBe(1);
});

test("hosted accounts ignore sandbox return parameters", async ({ page }) => {
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: true, user: null, checkout: true } }));
  let calls = 0;
  await page.route("**/api/dev/checkout**", route => { calls++; return route.abort(); });
  await page.goto("/?checkout=test-success&session_id=cs_test_localfixture12345");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  await expect(page.locator(".payment-notice")).toHaveCount(0);
  expect(calls).toBe(0);
});
