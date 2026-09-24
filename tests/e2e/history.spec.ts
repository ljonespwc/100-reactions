import { expectResultEvent } from "./helpers/result";
import { expect, test } from "@playwright/test";
import people from "../../src/data/people.json";
import { HISTORY_KEY } from "../../src/lib/history";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/react", (route) => route.fulfill({ status: 503, json: { error: "Test response not configured." } }));
});

test("saved runs survive reload and restore exact crowds without another API call", async ({ page }, testInfo) => {
  let calls = 0;
  const backupRequests: string[] = [];
  page.on("request", request => { if (request.url().includes("/api/history-backup")) backupRequests.push(request.url()); });
  const event = "Animals can now talk, but only for five minutes a day.";
  const firstChoices = people.map((p, i) => ({ personId: p.id, reactionId: i % 2 ? "celebrating" : "worried" }));
  await page.route("**/api/react", async (route) => {
    calls++;
    if (calls === 3) { await route.fulfill({ status: 502, json: { error: "Please try again." } }); return; }
    await route.fulfill({ json: { ...route.request().postDataJSON(), reactions: calls === 1 ? firstChoices : people.map((p) => ({ personId: p.id, reactionId: "happy" })) } });
  });
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("No saved crowds yet.");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Your history", exact: true })).toBeFocused();
  await page.getByRole("textbox").fill(event);
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".emoji-current").filter({ hasText: "🥳" })).toHaveCount(50);
  await expect(page.getByRole("textbox")).toHaveValue("");
  await expect(page.getByRole("button", { name: "Show their reactions" })).toBeDisabled();
  await expect(page.locator(".result-row-event p")).toHaveText(event);
  await page.getByRole("textbox").fill(event);
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".emoji-current").filter({ hasText: "😀" })).toHaveCount(100);
  await page.getByRole("textbox").fill(event);
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".crowd-section").getByRole("alert")).toContainText("Please try again.");
  await page.reload();
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Your past reactions" });
  await expect(dialog.locator(".history-entry")).toHaveCount(2);
  await expect(dialog.getByRole("button", { name: `Reopen: ${event}`, exact: true })).toHaveCount(2);
  await page.screenshot({ path: `work/history-${testInfo.project.name}.png` });
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await dialog.locator(".history-entry").last().click();
  await expect(dialog).not.toBeVisible();
  await expectResultEvent(page, event);
  await expect(page.getByRole("textbox")).toHaveValue("");
  await expect(page.getByRole("button", { name: "Show their reactions" })).toBeDisabled();
  await expect(page.locator(".result-row-event p")).toHaveText(event);
  await page.locator(".result-row").screenshot({ path: `work/history-result-${testInfo.project.name}.png` });
  await expect(page.getByRole("status")).toContainText("Saved reactions restored.");
  await expect(page.locator(".emoji-current").filter({ hasText: "🥳" })).toHaveCount(50);
  await expect(page.locator(".emoji-current").filter({ hasText: "😟" })).toHaveCount(50);
  const labels = await page.locator(".person").evaluateAll((nodes) => nodes.map((n) => n.getAttribute("aria-label")));
  expect(labels).toEqual(people.map((p, i) => `${p.role}: ${i % 2 ? "Wants to celebrate" : "Feels worried"}`));
  expect(await page.locator(".crowd-grid").evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(200);
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await dialog.locator(".history-entry").first().click();
  await expect(page.locator(".emoji-current").filter({ hasText: "😀" })).toHaveCount(100);
  await expect(page.locator('.emoji[data-previous="🥳"]')).toHaveCount(50);
  await expect(page.locator('.emoji[data-previous="😟"]')).toHaveCount(50);
  expect(calls).toBe(3);
  expect(backupRequests).toEqual([]);
});

test("blocked storage leaves a successful crowd available for this visit", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Full", "QuotaExceededError"); };
  });
  await page.route("**/api/react", (route) => route.fulfill({ json: {
    ...route.request().postDataJSON(), reactions: people.map((p) => ({ personId: p.id, reactionId: "happy" })),
  } }));
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("textbox").fill("An unsaved event");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.getByRole("status")).toContainText("100 reactions ready");
  await expect(page.locator(".crowd-section").getByRole("alert")).toContainText("couldn't be saved");
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await expect(page.getByRole("dialog").locator(".history-entry")).toHaveCount(1);
  await page.getByRole("button", { name: "Reopen: An unsaved event", exact: true }).click();
  await expect(page.locator(".emoji-current").filter({ hasText: "😀" })).toHaveCount(100);
});

test("corrupt history is reported without overwriting existing bytes", async ({ page }) => {
  await page.goto("/?crowd=everyday-people");
  await page.evaluate((key) => localStorage.setItem(key, "original corrupt bytes"), HISTORY_KEY);
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert").filter({ hasText: "couldn't be read" })).toBeVisible();
  await page.getByRole("button", { name: "Close history" }).click();
  expect(await page.evaluate((key) => localStorage.getItem(key), HISTORY_KEY)).toBe("original corrupt bytes");
});

// UI fixtures never consume or depend on the owner’s local allowance.
test.beforeEach(async ({ page }) => {
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 10, available: true, reason: null } } }));
});


test("history replay waits for the initial account check", async ({ page }) => {
  let release!: () => void;
  const ready = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/account", async route => { await ready; await route.fulfill({ json: { enabled: false, user: null } }); });
  const saved = { requestId: "waiting-account", event: "A saved event", savedAt: "2026-09-18T12:00:00Z", reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })) };
  await page.addInitScript(saved => localStorage.setItem("100-reactions:history:v1", JSON.stringify({ version: 1, entries: [saved] })), saved);
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  const reopen = page.getByRole("button", { name: "Reopen: A saved event", exact: true });
  await expect(reopen).toBeDisabled();
  release();
  await expect(reopen).toBeEnabled();
  await reopen.click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expectResultEvent(page, saved.event);
});
