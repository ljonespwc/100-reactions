import { openNavigation } from "./helpers/navigation";
import { expectResultEvent } from "./helpers/result";
import { expect, test } from "@playwright/test";
import people from "../../src/data/people.json";

const allowance = (remaining = 10, paidRemaining = 0) => ({ remaining, limit: 10, paidRemaining, available: remaining + paidRemaining > 0, reason: remaining + paidRemaining ? null : "free_limit" });
test.beforeEach(async ({ page }) => {
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: false, user: null } }));
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: allowance() } }));
  await page.route("**/api/react", route => route.fulfill({ json: { ...route.request().postDataJSON(), reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })), allowance: allowance(9) } }));
});

test("header font and geometry stay fixed across Play, Gallery, Leaderboard and About", async ({ page }) => {
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: true, user: null } }));
  await page.route("**/api/gallery", route => route.fulfill({ json: { entries: [] } }));
  await page.route("**/api/leaderboard**", route => route.fulfill({ json: { entries: [], offset: 0, total: 0, previous: null, next: null } }));
  await page.goto("/?crowd=everyday-people");
  await expect(page.locator(".account-nav")).toHaveText("Sign in");
  await page.evaluate(() => document.fonts.ready);
  const measure = () => page.locator(".masthead").evaluate(header =>
    [header, ...header.querySelectorAll(".wordmark, .wordmark img, .wordmark-copy > span, .site-nav > *")].map(el => {
      const rect = el.getBoundingClientRect(), style = getComputedStyle(el);
      return { x: rect.x, y: rect.height ? rect.y + scrollY : 0, width: rect.width, height: rect.height, font: style.fontFamily, size: style.fontSize, weight: style.fontWeight };
    }));
  const baseline = await measure();
  expect(baseline[0].font).toContain("Inter");
  for (const label of ["Gallery", "Leaderboard", "About", "Play"]) {
    await openNavigation(page);
    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: label, exact: true }).click();
    await expect(page.locator(".site-nav a[aria-current=page]")).toHaveText(label);
    expect(await measure()).toEqual(baseline);
  }
});

test("startup failure explains the disabled composer and Retry restores the unchanged draft", async ({ page }) => {
  let failing = true;
  await page.route("**/api/account", route => failing
    ? route.fulfill({ status: 503, contentType: "text/html", body: "<h1>Temporary upstream failure</h1>" })
    : route.fulfill({ json: { enabled: false, user: null } }));
  await page.goto("/?crowd=everyday-people");
  const composer = page.getByRole("textbox", { name: "What happened?" });
  await composer.fill("Keep this draft while the account service recovers");
  await expect(page.getByRole("button", { name: "Show their reactions" })).toBeDisabled();
  await expect(page.locator(".payment-notice")).toContainText("Your account couldn’t be checked");
  failing = false;
  await page.getByRole("button", { name: "Retry account check" }).click();
  await expect(page.getByRole("button", { name: "Show their reactions" })).toBeEnabled();
  await expect(composer).toHaveValue("Keep this draft while the account service recovers");
  await expect(page.locator(".payment-notice")).toHaveCount(0);
});

test("late allowance replies cannot overwrite generation or purchase updates", async ({ page }) => {
  let slow = false;
  let started = false;
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/allowance", async route => {
    if (slow) { started = true; await gate; }
    await route.fulfill({ json: { allowance: allowance() } });
  });
  await page.goto("/?crowd=everyday-people");
  await expect(page.locator(".run-allowance")).toContainText("10 free runs left");
  slow = true;
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect.poll(() => started).toBe(true);
  await page.getByRole("textbox", { name: "What happened?" }).fill("Everybody gets a day off");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".run-allowance")).toContainText("9 free runs left");
  const delayedReply = page.waitForResponse(response => response.url().endsWith("/api/allowance"));
  release();
  await delayedReply;
  await expect(page.locator(".run-allowance")).toContainText("9 free runs left");
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: allowance(0, 100) } }));
  await page.evaluate(() => window.dispatchEvent(new Event("reactions-account-change")));
  await expect(page.locator(".run-allowance")).toHaveText("100 runs left");
  await expect(page.getByRole("button", { name: "More runs", exact: true })).toHaveCount(0);
});

test("About defers Play work, then preserves the draft and suspends hidden allowance refresh", async ({ page }) => {
  let reads = 0;
  await page.route("**/api/allowance", route => { reads++; return route.fulfill({ json: { allowance: allowance() } }); });
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: "Finally, a practical use for AI." })).toBeVisible();
  await expect(page.locator(".composer")).toHaveCount(0);
  expect(reads).toBe(0);
  await openNavigation(page);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Play", exact: true }).click();
  await page.getByRole("textbox", { name: "What happened?" }).fill("My unfinished event");
  await expect(page.locator(".run-allowance")).toContainText("10 free runs left");
  await openNavigation(page);
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(page.locator(".composer")).toBeHidden();
  const before = reads;
  const accountRefresh = page.waitForResponse(response => response.url().endsWith("/api/account"));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await accountRefresh;
  await expect(page.getByRole("heading", { name: "Finally, a practical use for AI." })).toBeVisible();
  expect(reads).toBe(before);
  await openNavigation(page);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Play", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "What happened?" })).toHaveValue("My unfinished event");
  await expect.poll(() => reads).toBeGreaterThan(before);
});

test("account history loads older pages, preserves loaded records on failure, and restores without generation", async ({ page }) => {
  let generated = 0;
  let failOlder = true;
  let failFirst = true;
  const entries = Array.from({ length: 100 }, (_, i) => ({ requestId: `history-${String(i).padStart(3, "0")}`, savedAt: "2026-09-19T00:00:00Z", event: `Saved event ${i}`, reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })) }));
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: true, user: { id: "history-user", email: "test@example.com" } } }));
  await page.route("**/api/history*", route => {
    const older = new URL(route.request().url()).searchParams.has("cursor");
    if ((!older && failFirst) || (older && failOlder)) return route.fulfill({ status: 502, contentType: "text/html", body: "Bad gateway" });
    return route.fulfill({ json: { version: 1, entries: entries.slice(older ? 50 : 0, older ? 100 : 50), nextCursor: older ? null : "next-page" } });
  });
  await page.route("**/api/react", route => { generated++; return route.abort(); });
  await page.goto("/?crowd=everyday-people");
  await expect(page.locator(".account-nav")).toHaveText("Account");
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  const history = page.getByRole("dialog", { name: "Your past reactions" });
  await expect(history.getByRole("alert")).toContainText("Your account history couldn’t load");
  await expect(history.locator(".history-empty")).toHaveCount(0);
  failFirst = false;
  await history.getByRole("button", { name: "Reload history" }).click();
  await expect(history.locator(".history-entry")).toHaveCount(50);
  await history.getByRole("button", { name: "Load older" }).click();
  await expect(history.getByRole("alert")).toContainText("Your account history couldn’t load");
  await expect(history.locator(".history-entry")).toHaveCount(50);
  failOlder = false;
  await history.getByRole("button", { name: "Load older" }).click();
  await expect(history.locator(".history-entry")).toHaveCount(100);
  await expect(history.getByRole("button", { name: "Load older" })).toHaveCount(0);
  await history.getByRole("button", { name: "Reopen: Saved event 99", exact: true }).click();
  await expectResultEvent(page, "Saved event 99");
  expect(generated).toBe(0);
});
