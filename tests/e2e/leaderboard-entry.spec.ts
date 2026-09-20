import { expect, test, type Page } from "@playwright/test";
import people from "../../src/data/people.json";
import { HISTORY_KEY } from "../../src/lib/history";

const saved = { requestId: "player-run", event: "Everyone can understand their cat.", crowdId: "everyday-people", crowdVersion: 1, savedAt: "2026-09-20T12:00:00Z", reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })) };
const player = { displayName: "Captain Cat", avatar: "🦊" };
const entry = { id: saved.requestId, result: saved, publishedAt: saved.savedAt, claps: 2, yourClaps: 0, leaderboard: { player, shareId: "b".repeat(32) } };
async function setup(page: Page, signedIn = false, owner = false) {
  await page.route("**/api/react", route => route.abort());
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: true, user: signedIn ? { id: "account-id", email: "private@example.com", owner } : null } }));
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 0, limit: 3, available: false, reason: "free_limit" } } }));
  await page.route("**/api/history*", route => route.fulfill({ json: { version: 1, entries: [saved], nextCursor: null } }));
  await page.addInitScript(({ saved, key }) => localStorage.setItem(key, JSON.stringify({ version: 1, entries: [saved] })), { saved, key: HISTORY_KEY });
}
async function openEntry(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await page.getByRole("button", { name: `Reopen: ${saved.event}` }).click();
  await page.locator(".result-row").getByRole("button", { name: "Enter the leaderboard", exact: true }).click();
  return page.locator(".leaderboard-dialog[open]");
}

test("entry transition preserves closing, reopening and reduced-motion behavior", async ({ page }) => {
  await setup(page);
  await page.route("**/api/leaderboard**", route => route.fulfill({ json: { eligible: true, state: "available", player: null } }));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const dialog = await openEntry(page);
  await expect(dialog.getByLabel("Display name")).toBeVisible();
  expect(await dialog.evaluate(el => getComputedStyle(el).transitionDuration)).toContain("0.18s");
  await page.keyboard.press("Escape");
  await expect(page.locator(".leaderboard-dialog[open]")).toHaveCount(0);
  const trigger = page.locator(".result-row .leaderboard-enter");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(dialog.getByLabel("Display name")).toBeVisible();
  await dialog.getByRole("button", { name: "Close leaderboard entry" }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trigger.click();
  expect(await dialog.evaluate(el => getComputedStyle(el).transitionDuration)).toBe("0s");
  await expect(dialog.getByLabel("Display name")).toBeVisible();
});

test("guest opts in without credits, remembers avatar, and sees public attribution", async ({ page }, info) => {
  await setup(page);
  let submitted: Record<string, unknown> | null = null;
  await page.route("**/api/leaderboard**", route => {
    if (route.request().method() === "POST") { submitted = route.request().postDataJSON(); return route.fulfill({ json: { entered: true } }); }
    if (new URL(route.request().url()).searchParams.has("runId")) return route.fulfill({ json: { eligible: true, state: submitted ? "entered" : "available", player: null } });
    return route.fulfill({ json: { entries: [entry] } });
  });
  const dialog = await openEntry(page);
  await expect(dialog).toContainText("Your name, emoji, scenario and reactions will be public.");
  expect(submitted).toBeNull();
  await dialog.getByLabel("Display name").fill(player.displayName);
  await dialog.getByRole("button", { name: `Avatar ${player.avatar}` }).click();
  await page.screenshot({ path: `work/leaderboard-entry-${info.project.name}.png` });
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await dialog.getByRole("button", { name: "Enter the leaderboard", exact: true }).click();
  expect(submitted).toEqual({ action: "enter", runId: saved.requestId, player });
  await expect(dialog).toContainText("Reaction entered");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("100-reactions-player-v1")!))).toEqual(player);
  await dialog.getByRole("link", { name: "View leaderboard" }).click();
  await expect(page.locator(".leaderboard-player")).toContainText(player.displayName);
  await expect(page.locator(".entry-hero")).toContainText("Everyday People");
  await expect(page.getByRole("button", { name: "Remove from leaderboard" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Report this reaction" })).toBeVisible();
  await page.screenshot({ path: `work/leaderboard-player-${info.project.name}.png` });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("account profile pre-fills and moderation failures keep the editable name", async ({ page }) => {
  await setup(page, true);
  await page.addInitScript(() => localStorage.setItem("100-reactions-player-v1", JSON.stringify({ displayName: "Guest preference", avatar: "🤖" })));
  let attempts = 0;
  await page.route("**/api/leaderboard**", route => {
    if (route.request().method() === "GET") return route.fulfill({ json: { eligible: true, state: "available", player } });
    attempts++;
    return attempts === 1 ? route.fulfill({ status: 422, json: { error: "Please choose a different display name." } }) : route.fulfill({ json: { entered: true } });
  });
  const dialog = await openEntry(page);
  await expect(dialog.getByLabel("Display name")).toHaveValue(player.displayName);
  await expect(dialog.getByRole("button", { name: `Avatar ${player.avatar}` })).toHaveAttribute("aria-pressed", "true");
  await dialog.getByRole("button", { name: "Enter the leaderboard", exact: true }).click();
  await expect(dialog.getByRole("alert")).toHaveText("Please choose a different display name.");
  await expect(dialog.getByLabel("Display name")).toHaveValue(player.displayName);
  await dialog.getByLabel("Display name").fill("Friendly Fox");
  await dialog.getByRole("button", { name: "Enter the leaderboard", exact: true }).click();
  await expect(dialog).toContainText("Reaction entered");
  expect(attempts).toBe(2);
});

for (const state of ["unverified", "removed"]) {
  test(`${state} result cannot enter and stays viewable`, async ({ page }) => {
    await setup(page);
    let writes = 0;
    await page.route("**/api/leaderboard**", route => {
      if (route.request().method() === "POST") writes++;
      return route.fulfill({ json: { eligible: state === "removed", state, player: null } });
    });
    const dialog = await openEntry(page);
    await expect(dialog).toContainText(state === "removed" ? "was removed" : "can’t be verified");
    await expect(dialog.getByLabel("Display name")).toHaveCount(0);
    await dialog.getByRole("button", { name: "Close leaderboard entry" }).click();
    await expect(page.locator(".crowd-grid .person")).toHaveCount(100);
    expect(writes).toBe(0);
  });
}

test("owner removal confirms, hides entry and leaves sharing and reports wired to the same snapshot", async ({ page }, info) => {
  await setup(page, true, true);
  let removed = false;
  await page.route("**/api/leaderboard**", route => {
    if (route.request().method() === "POST") { expect(route.request().postDataJSON()).toEqual({ action: "remove", runId: saved.requestId }); removed = true; return route.fulfill({ json: { removed: true } }); }
    return route.fulfill({ json: { entries: removed ? [] : [entry] } });
  });
  let report: unknown;
  await page.route("**/api/reports", route => { report = route.request().postDataJSON(); return route.fulfill({ json: { received: true } }); });
  await page.goto("/leaderboard?sort=impact");
  await expect(page.locator(".leaderboard-player")).toContainText(player.displayName);
  await page.getByRole("button", { name: "Report this reaction" }).click();
  await page.getByRole("button", { name: "Send report" }).click();
  expect(report).toEqual({ shareId: entry.leaderboard.shareId, reason: "abuse", detail: "" });
  await page.getByRole("button", { name: "Close report" }).click();
  await page.getByRole("button", { name: "Remove from leaderboard" }).click();
  const dialog = page.getByRole("dialog", { name: "Remove this entry?" });
  await expect(dialog).toContainText("Private history and shared links stay available.");
  expect(removed).toBe(false);
  await page.screenshot({ path: `work/leaderboard-remove-${info.project.name}.png` });
  await dialog.getByRole("button", { name: "Keep entry" }).click();
  expect(removed).toBe(false);
  await page.getByRole("button", { name: "Remove from leaderboard" }).click();
  await dialog.getByRole("button", { name: "Remove entry", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Be the first on the leaderboard." })).toBeVisible();
  expect(removed).toBe(true);
});
