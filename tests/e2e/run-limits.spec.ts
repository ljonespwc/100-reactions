import { expect, test } from "@playwright/test";
import people from "../../src/data/people.json";

test("third result precedes paid placeholder; sharing/history remain free after limit and reload", async ({ page }, testInfo) => {
  let remaining = 1, calls = 0;
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: false, user: null, localCheckout: false } }));
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining, limit: 3, available: remaining > 0, reason: remaining ? null : "free_limit" } } }));
  await page.route("**/api/history-backup", route => route.fulfill({ json: { saved: 1 } }));
  await page.route("**/api/react", route => {
    calls++; remaining = 0;
    return route.fulfill({ json: { ...route.request().postDataJSON(), reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })), allowance: { remaining: 0, limit: 3, available: false, reason: "free_limit" } } });
  });
  await page.goto("/");
  await expect(page.locator(".run-allowance")).toContainText("1 of 3");
  await expect(page.getByRole("button", { name: "Preview payment modal" })).toHaveCount(0);
  await page.getByRole("textbox").fill("😀".repeat(501));
  await expect(page.locator("#event-hint")).toHaveText("501 / 500 characters");
  await expect(page.getByRole("button", { name: "Show their reactions" })).toBeDisabled();
  await page.getByRole("textbox").fill("Everyone gets a garden.");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".event-result")).toContainText("Everyone gets a garden.");
  await expect(page.locator(".limit-dialog")).not.toBeVisible();
  await page.locator(".person").first().scrollIntoViewIfNeeded();
  await expect(page.locator(".crowd-grid")).not.toHaveClass(/reveal-waiting/);
  await page.waitForTimeout(1500);
  await expect(page.locator(".limit-dialog")).not.toBeVisible();
  await expect(page.locator(".limit-dialog")).toBeVisible();
  await expect(page.locator(".run-pack")).toContainText("$10");
  await expect(page.locator(".run-pack")).toContainText("100 more runs");
  await expect(page.locator(".checkout-note")).toContainText("Checkout is unavailable.");
  await page.screenshot({ path: `work/run-limit-${testInfo.project.name}.png` });
  await page.getByRole("button", { name: "Close run limit" }).click();
  await page.getByRole("textbox").fill("My next event draft");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".limit-dialog")).toBeVisible(); expect(calls).toBe(1);
  await page.getByRole("button", { name: "Back to my crowd", exact: true }).click();
  await expect(page.getByRole("textbox")).toHaveValue("My next event draft");
  await page.getByRole("button", { name: "Share this reaction", exact: true }).click();
  await expect(page.getByRole("link", { name: "Save preview image", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Close sharing" }).click();
  await page.reload(); await expect(page.locator(".run-allowance")).toContainText("0 of 3");
  await page.getByRole("button", { name: "History", exact: true }).click();
  await page.getByRole("button", { name: "Reopen: Everyone gets a garden.", exact: true }).click();
  await expect(page.locator(".event-result")).toContainText("Everyone gets a garden."); expect(calls).toBe(1);
});

test("uncertain response retries the same ID and event while preserving an edited draft", async ({ page }) => {
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 3, available: true, reason: null } } }));
  await page.route("**/api/history-backup", route => route.fulfill({ json: { saved: 1 } }));
  const attempts: { requestId: string; event: string }[] = [];
  await page.route("**/api/react", route => {
    attempts.push(route.request().postDataJSON());
    if (attempts.length === 1) return route.abort();
    return route.fulfill({ json: { ...route.request().postDataJSON(), reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })), allowance: { remaining: 2, limit: 3, available: true, reason: null } } });
  });
  await page.goto("/"); await page.getByRole("textbox").fill("An original event");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.getByRole("button", { name: "Check this request again" })).toBeVisible();
  await page.getByRole("textbox").fill("An edited draft");
  await page.getByRole("button", { name: "Check this request again" }).click();
  await expect(page.locator(".event-result")).toContainText("An original event");
  await expect(page.getByRole("textbox")).toHaveValue("An edited draft");
  expect(attempts).toHaveLength(2); expect(attempts[0]).toEqual(attempts[1]);
});


test("unlimited local mode previews the payment modal without a run and still generates after exhausted quota", async ({ page }) => {
  let calls = 0;
  const allowance = { remaining: 0, limit: 3, available: true, reason: null, localUnlimited: true };
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance } }));
  await page.route("**/api/history-backup", route => route.fulfill({ json: { saved: 1 } }));
  await page.route("**/api/react", route => {
    calls++;
    return route.fulfill({ json: { ...route.request().postDataJSON(), reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })), allowance } });
  });
  await page.goto("/");
  await expect(page.locator(".run-allowance")).toContainText("Local dev · unlimited runs");
  await page.getByRole("textbox").fill("My local testing draft");
  await page.getByRole("button", { name: "Preview payment modal" }).click();
  await expect(page.locator(".limit-dialog")).toBeVisible();
  await expect(page.locator(".run-pack")).toContainText("$10");
  expect(calls).toBe(0);
  await page.getByRole("button", { name: "Close run limit" }).click();
  await expect(page.getByRole("textbox")).toHaveValue("My local testing draft");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".event-result")).toContainText("My local testing draft");
  await expect(page.locator(".status")).toContainText("100 reactions ready");
  // Wait beyond the automatic offer delay used by regular metered runs.
  await page.locator(".person").first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(3000);
  await expect(page.locator(".limit-dialog")).not.toBeVisible();
  await page.getByRole("button", { name: "Preview payment modal" }).click();
  await expect(page.locator(".limit-dialog")).toBeVisible();
  expect(calls).toBe(1);
});
