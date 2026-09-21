import { openNavigation } from "./helpers/navigation";
import { expectResultEvent } from "./helpers/result";
import { expect, test, type Page } from "@playwright/test";
import people from "../../src/data/people.json";

async function hostedFlow(page: Page, options: { signedIn?: boolean; remaining?: number; paid?: number; checkoutFails?: boolean } = {}) {
  let user = options.signedIn ? { id: "account-a", email: "player@example.com" } : null;
  let remaining = options.remaining ?? 0;
  const paidRemaining = options.paid ?? 0;
  const checkoutIds: string[] = [];
  let generations = 0;
  const allowance = () => ({ remaining, paidRemaining, limit: 3, available: remaining + paidRemaining > 0, reason: remaining + paidRemaining ? null : "free_limit" });
  await page.route("**/api/account", route => {
    if (route.request().method() === "GET") return route.fulfill({ json: { enabled: true, user, checkout: true, localCheckout: false } });
    const input = route.request().postDataJSON();
    if (input.action === "send") return route.fulfill({ json: { destination: "p••••@example.com", cooldown: 60 } });
    if (input.action === "verify") {
      if (input.code !== "123456") return route.fulfill({ status: 400, json: { error: "That code is incorrect or expired." } });
      user = { id: "account-a", email: "player@example.com" };
      return route.fulfill({ json: { user } });
    }
    return route.abort();
  });
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: allowance() } }));
  await page.route("**/api/history", route => route.fulfill({ json: { version: 1, entries: [] } }));
  await page.route("**/api/react", route => {
    generations++; remaining = 0;
    return route.fulfill({ json: { ...route.request().postDataJSON(), reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })), allowance: allowance() } });
  });
  await page.route("**/api/checkout", route => {
    checkoutIds.push(route.request().postDataJSON().requestId);
    if (options.checkoutFails && checkoutIds.length === 1) return route.fulfill({ status: 503, json: { error: "Checkout is temporarily unavailable." } });
    return route.fulfill({ json: { url: "https://checkout.stripe.com/c/pay/test-offer" } });
  });
  await page.route("https://checkout.stripe.com/**", route => route.fulfill({ contentType: "text/html", body: "<h1>Mock Stripe Checkout</h1>" }));
  await page.goto("/?crowd=everyday-people");
  await expect(page.locator(".run-allowance")).toBeVisible();
  await page.getByRole("textbox", { name: "What happened?" }).fill("Keep my next event draft");
  return { checkoutIds, generations: () => generations };
}

async function enterCode(page: Page) {
  await page.getByLabel("Email address").fill("player@example.com");
  await page.getByRole("button", { name: "Send code", exact: true }).click();
  await page.getByLabel("Digit 1 of 6").fill("123456");
}

for (const signedIn of [false, true]) {
  test(`hosted third run reveals before the offer, then ${signedIn ? "direct checkout" : "email verification and checkout"}`, async ({ page }) => {
    const flow = await hostedFlow(page, { signedIn, remaining: 1 });
    await page.getByRole("button", { name: "Show their reactions" }).click();
    await expectResultEvent(page, "Keep my next event draft");
    await page.locator(".person").first().scrollIntoViewIfNeeded();
    await expect(page.locator(".crowd-grid")).not.toHaveClass(/reveal-waiting/);
    await page.waitForTimeout(1500);
    await expect(page.locator(".limit-dialog")).not.toBeVisible();
    await expect(page.locator(".limit-dialog")).toBeVisible();
    await expect(page.locator(".account-dialog")).not.toBeVisible();
    await expect(page.locator(".limit-dialog")).not.toContainText("4242");
    await page.getByRole("button", { name: "Keep exploring", exact: true }).click();
    await page.getByRole("textbox", { name: "What happened?" }).fill("A new unsent draft");
    await page.getByRole("button", { name: "Show their reactions" }).click();
    await expect(page.locator(".limit-dialog")).toBeVisible();
    expect(flow.generations()).toBe(1);
    await page.getByRole("button", { name: "Close run limit" }).click();
    await page.getByRole("button", { name: "More runs", exact: true }).click();
    await page.locator(".limit-dialog").getByRole("button", { name: "Get 100 more runs", exact: true }).click();
    if (!signedIn) {
      await expect(page.getByRole("dialog", { name: "Continue with email" })).toBeVisible();
      expect(flow.checkoutIds).toHaveLength(0);
      await enterCode(page);
      await page.getByLabel("Digit 1 of 6").fill("000000");
      await page.getByRole("button", { name: "Continue", exact: true }).click();
      await expect(page.locator(".account-dialog").getByRole("alert")).toContainText("incorrect");
      expect(flow.checkoutIds).toHaveLength(0);
      await page.getByLabel("Digit 1 of 6").fill("123456");
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    }
    await expect(page).toHaveURL("https://checkout.stripe.com/c/pay/test-offer");
    expect(flow.checkoutIds).toHaveLength(1);
  });

  test(`checkout failure remains retryable ${signedIn ? "in the offer" : "after signing in"}`, async ({ page }) => {
    const flow = await hostedFlow(page, { signedIn, checkoutFails: true });
    await page.getByRole("button", { name: "More runs", exact: true }).click();
    await page.locator(".limit-dialog").getByRole("button", { name: "Get 100 more runs", exact: true }).click();
    if (!signedIn) {
      await enterCode(page);
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    }
    const dialog = page.locator(signedIn ? ".limit-dialog" : ".account-dialog");
    await expect(dialog.getByRole("alert")).toContainText("temporarily unavailable");
    await expect(page.getByRole("textbox", { name: "What happened?" })).toHaveValue("Keep my next event draft");
    await dialog.getByRole("button", { name: "Get 100 more runs", exact: true }).click();
    await expect(page).toHaveURL("https://checkout.stripe.com/c/pay/test-offer");
    expect(flow.checkoutIds).toHaveLength(2);
    expect(flow.checkoutIds[0]).toBe(flow.checkoutIds[1]);
    expect(flow.generations()).toBe(0);
  });
}

test("dismissing purchase sign-in clears the checkout intent for ordinary sign-in", async ({ page }) => {
  const flow = await hostedFlow(page);
  await page.getByRole("button", { name: "More runs", exact: true }).click();
  await page.locator(".limit-dialog").getByRole("button", { name: "Get 100 more runs", exact: true }).click();
  await enterCode(page);
  await page.getByRole("button", { name: "Close account" }).click();
  await expect(page.getByRole("textbox", { name: "What happened?" })).toHaveValue("Keep my next event draft");
  await openNavigation(page);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.locator(".account-nav")).toHaveText("Account");
  await expect(page.locator(".account-dialog")).not.toBeVisible();
  expect(flow.checkoutIds).toHaveLength(0);
});

test("paid runs prevent an automatic offer when the last free run finishes", async ({ page }) => {
  const flow = await hostedFlow(page, { signedIn: true, remaining: 1, paid: 100 });
  await expect(page.locator(".run-allowance")).toHaveText("1 free run left");
  await expect(page.getByRole("button", { name: "More runs", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".crowd-impact .share-trigger")).toBeVisible();
  await expect(page.locator(".run-allowance")).toHaveText("100 runs left");
  await expect(page.getByRole("button", { name: "More runs", exact: true })).toHaveCount(0);
  await page.locator(".person").first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(3200);
  await expect(page.locator(".limit-dialog")).not.toBeVisible();
  await expect(page.locator(".account-dialog")).not.toBeVisible();
  expect(flow.checkoutIds).toHaveLength(0);
  expect(flow.generations()).toBe(1);
});

test("closing while verification is pending prevents automatic checkout", async ({ page }) => {
  const flow = await hostedFlow(page);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  let verifying = false;
  await page.route("**/api/account", async route => {
    if (route.request().method() === "POST" && route.request().postDataJSON().action === "verify") {
      verifying = true;
      await pending;
    }
    await route.fallback();
  });
  await page.getByRole("button", { name: "More runs", exact: true }).click();
  await page.locator(".limit-dialog").getByRole("button", { name: "Get 100 more runs", exact: true }).click();
  await enterCode(page);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect.poll(() => verifying).toBe(true);
  await page.getByRole("button", { name: "Close account" }).click();
  release();
  await expect(page.locator(".account-nav")).toHaveText("Account");
  await expect(page.locator(".account-dialog")).not.toBeVisible();
  expect(flow.checkoutIds).toHaveLength(0);
});

test("server quota rejection shows the same offer when the client allowance is stale", async ({ page }) => {
  const flow = await hostedFlow(page, { remaining: 1 });
  await page.route("**/api/react", route => route.fulfill({ status: 429, json: {
    error: "That’s your three free runs.", code: "free_limit",
    allowance: { remaining: 0, paidRemaining: 0, limit: 3, available: false, reason: "free_limit" },
  } }));
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".limit-dialog")).toBeVisible();
  await expect(page.locator(".account-dialog")).not.toBeVisible();
  await expect(page.locator(".limit-dialog").getByRole("button", { name: "Get 100 more runs", exact: true })).toBeVisible();
  expect(flow.checkoutIds).toHaveLength(0);
});
