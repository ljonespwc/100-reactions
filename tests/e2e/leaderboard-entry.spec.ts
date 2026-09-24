import { expect, test, type Page } from "@playwright/test";
import people from "../../src/data/people.json";
import { HISTORY_KEY } from "../../src/lib/history";
import { leaderboardPage } from "../../src/lib/leaderboard-page";

const saved = { requestId: "player-run", event: "Everyone can understand their cat.", crowdId: "everyday-people", crowdVersion: 1, savedAt: "2026-09-20T12:00:00Z", reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })) };
const player = { displayName: "Captain Cat", avatar: "🍕" };
const entry = { id: saved.requestId, result: saved, publishedAt: saved.savedAt, claps: 2, yourClaps: 0, leaderboard: { player, shareId: "b".repeat(32) } };
async function setup(page: Page, signedIn = false, owner = false) {
  await page.route("**/api/react", route => route.abort());
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: true, user: signedIn ? { id: "account-id", email: "private@example.com", owner } : null } }));
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 0, limit: 10, available: false, reason: "free_limit" } } }));
  await page.route("**/api/history*", route => route.fulfill({ json: { version: 1, entries: [saved], nextCursor: null } }));
  await page.addInitScript(({ saved, key }) => localStorage.setItem(key, JSON.stringify({ version: 1, entries: [saved] })), { saved, key: HISTORY_KEY });
}
async function openEntry(page: Page) {
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await page.getByRole("button", { name: `Reopen: ${saved.event}` }).click();
  await page.locator(".result-row").getByRole("button", { name: "Join the leaderboard", exact: true }).click();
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
  await dialog.getByLabel("Display name").fill("Quiet player");
  await page.route("**/api/leaderboard", route => route.fulfill({ json: { entered: true } }));
  await dialog.getByRole("button", { name: "Post my score" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator(".leaderboard-confetti")).toBeHidden();
  await expect(page.locator(".leaderboard-success")).toBeVisible();
});

test("guest opts in without credits, remembers avatar, and sees public attribution", async ({ page }, info) => {
  await setup(page);
  const competitors = Array.from({ length: 44 }, (_, i) => ({ ...entry, id: `other-${String(i).padStart(3, "0")}`,
    result: { ...saved, requestId: `other-${String(i).padStart(3, "0")}`, event: `Competing event ${i}.` },
    publishedAt: i < 24 ? "2026-09-19T00:00:00Z" : "2026-09-21T00:00:00Z" }));
  let submitted: Record<string, unknown> | null = null;
  await page.route("**/api/leaderboard**", route => {
    if (route.request().method() === "POST") { submitted = route.request().postDataJSON(); return route.fulfill({ json: { entered: true } }); }
    if (new URL(route.request().url()).searchParams.has("runId")) return route.fulfill({ json: { eligible: true, state: submitted ? "entered" : "available", player: null } });
    const url = new URL(route.request().url());
    return route.fulfill({ json: leaderboardPage([...competitors, entry], "impact", url.searchParams.get("entry")) });
  });
  const dialog = await openEntry(page);
  await expect(dialog).toContainText("Your name, emoji, scenario and reactions will be public.");
  expect(submitted).toBeNull();
  await dialog.getByLabel("Display name").fill(player.displayName);
  await expect(dialog.getByRole("button", { name: /^Avatar / })).toHaveCount(12);
  await dialog.getByRole("button", { name: "More emojis" }).click();
  await expect(dialog.getByRole("button", { name: /^Avatar / })).toHaveCount(48);
  expect(await dialog.locator(".avatar-options").evaluate(el => el.clientHeight <= 216)).toBe(true);
  await dialog.getByRole("button", { name: `Avatar ${player.avatar}` }).click();
  await expect(dialog.getByRole("button", { name: /^Avatar / })).toHaveCount(12);
  await expect(dialog.getByRole("button", { name: `Avatar ${player.avatar}` })).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: `work/leaderboard-entry-${info.project.name}.png` });
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await dialog.getByRole("button", { name: "Post my score", exact: true }).click();
  expect(submitted).toEqual({ action: "enter", runId: saved.requestId, player });
  await expect(dialog).toBeHidden();
  await expect(page.locator(".result-row").getByRole("button", { name: "Score submitted!" })).toBeVisible();
  const confetti = page.locator("canvas.leaderboard-confetti");
  await expect(confetti).toBeVisible();
  await expect.poll(() => confetti.evaluate((el: HTMLCanvasElement) => {
    const pixels = el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data;
    const colors = new Set<string>();
    for (let i = 0; i < pixels.length; i += 4) if (pixels[i + 3] === 255) colors.add(`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`);
    return colors.size;
  })).toBeGreaterThan(3);
  await page.screenshot({ path: `work/leaderboard-burst-${info.project.name}.png` });
  await expect(confetti).toHaveCount(0, { timeout: 10_000 });
  await expect(page.locator(".leaderboard-success")).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("100-reactions-player-v1")!))).toEqual(player);
  const link = page.locator(".leaderboard-success").getByRole("link", { name: "View leaderboard" });
  await expect(link).toHaveAttribute("href", `/leaderboard?sort=impact&entry=${entry.id}`);
  await page.locator(".result-row .leaderboard-enter").click();
  await expect(dialog.getByRole("link", { name: "View leaderboard" })).toHaveAttribute("href", `/leaderboard?sort=impact&entry=${entry.id}`);
  await dialog.getByRole("button", { name: "Close leaderboard entry" }).click();
  await link.click();
  await expect(page.locator(".rank-circle-navigation .rank-position")).toHaveText("#25");
  await expect(page.locator(".entry-title")).toHaveText(saved.event);
  await expect(page.locator(".leaderboard-player")).toContainText(player.displayName);
  await expect(page.locator(".entry-hero")).toContainText("Everyday people");
  await expect(page.getByRole("button", { name: "Remove from leaderboard" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Report this reaction" })).toBeVisible();
  await page.screenshot({ path: `work/leaderboard-player-${info.project.name}.png` });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("ranked browsing crosses batch boundaries, reloads deep links and reaches the last entry", async ({ page }) => {
  await setup(page);
  const entries = Array.from({ length: 105 }, (_, i) => {
    const id = `rank-${String(i + 1).padStart(3, "0")}`;
    return { ...entry, id, result: { ...saved, requestId: id, event: `Ranked event ${i + 1}.` }, claps: i };
  });
  let reads = 0;
  let failNext = false;
  await page.route("**/api/leaderboard**", route => {
    reads++;
    const url = new URL(route.request().url());
    if (failNext) { failNext = false; return route.fulfill({ status: 503, json: { error: "Try again shortly." } }); }
    return route.fulfill({ json: leaderboardPage(entries, url.searchParams.get("sort") === "impact" ? "impact" : "claps", url.searchParams.get("entry")) });
  });
  await page.goto("/leaderboard?sort=impact&entry=rank-021");
  const navigation = page.getByRole("navigation", { name: "Leaderboard navigation", exact: true });
  const badge = navigation.locator(".rank-position");
  await expect(badge).toHaveText("#21");
  await navigation.getByRole("button", { name: "Previous crowd" }).click();
  await expect(badge).toHaveText("#20");
  failNext = true;
  await navigation.getByRole("button", { name: "Next crowd" }).click();
  await expect(page.getByRole("heading", { name: "Couldn’t load crowds." })).toBeVisible();
  await page.goBack(); await expect(badge).toHaveText("#20");
  await navigation.getByRole("button", { name: "Next crowd" }).click();
  await expect(badge).toHaveText("#21");
  const before = reads;
  await navigation.getByRole("button", { name: "Next crowd" }).click();
  await expect(badge).toHaveText("#22");
  expect(reads).toBe(before);
  await page.goBack(); await expect(badge).toHaveText("#21");
  await page.reload(); await expect(badge).toHaveText("#21");
  await page.goto("/leaderboard?sort=impact&entry=rank-105");
  await expect(badge).toHaveText("#105");
  await expect(navigation.getByRole("button", { name: "Next crowd" })).toBeDisabled();
  expect(await badge.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.getByRole("button", { name: "Most applauded", exact: true }).click();
  await expect(badge).toHaveText("#1");
  await expect(page.locator(".entry-title")).toHaveText("Ranked event 105.");
  await expect(navigation.getByRole("button", { name: "Previous crowd" })).toBeDisabled();
  await page.goto("/leaderboard?sort=impact&entry=removed-run");
  await expect(page.getByRole("heading", { name: "This crowd has left the collection." })).toBeVisible();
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
  await dialog.getByRole("button", { name: "Post my score", exact: true }).click();
  await expect(dialog.getByRole("alert")).toHaveText("Please choose a different display name.");
  await expect(page.locator(".leaderboard-confetti")).toHaveCount(0);
  await expect(dialog.getByLabel("Display name")).toHaveValue(player.displayName);
  await dialog.getByLabel("Display name").fill("Friendly Fox");
  await dialog.getByRole("button", { name: "Post my score", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator(".result-row").getByRole("button", { name: "Score submitted!" })).toBeVisible();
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
    await expect(dialog).toContainText(state === "removed" ? "was removed" : "This older reaction doesn’t have a verified run record, so it can’t enter the leaderboard. You can still view and share it.");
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
    return route.fulfill({ json: leaderboardPage(removed ? [] : [entry], "impact", null) });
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
