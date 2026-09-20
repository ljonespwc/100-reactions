import { expect, test } from "@playwright/test";
import people from "../../src/data/people.json";

const saved = { requestId: "old-crowd", event: "An event saved before scoring existed.", savedAt: "2026-09-18T12:00:00Z", reactions: people.map((p, i) => ({ personId: p.id, reactionId: ["neutral", "watching", "happy", "fired_up", "heartbroken"][i % 5] })) };
test.beforeEach(async ({ page }) => {
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 0, limit: 3, available: false, reason: "free_limit" } } }));
  await page.route("**/api/history-backup", route => route.fulfill({ json: { saved: 1 } }));
  await page.route("**/api/gallery", route => route.fulfill({ json: { entries: [{ id: saved.requestId, publishedAt: saved.savedAt, result: saved, claps: 8, yourClaps: 0 }] } }));
});

test("old history, Gallery, Leaderboard and exports agree without spending a run", async ({ page }, info) => {
  async function checkReplay() {
    const grid = page.locator(".crowd-grid:visible");
    await expect(grid.locator(".revealed")).toHaveCount(100);
    await grid.locator(".person").first().scrollIntoViewIfNeeded();
    await expect(grid).not.toHaveClass(/reveal-waiting/);
    const motion = await grid.evaluate(el => {
      const animations = el.getAnimations({ subtree: true });
      const current = animations.filter(a => (a as CSSAnimation).animationName === "ripple-in");
      const fresh = current.some(a => a.playState === "running" && Number(a.currentTime) < 1000);
      animations.forEach(a => a.finish());
      return { count: current.length, fresh };
    });
    expect(motion).toEqual({ count: 100, fresh: true });
  }
  let runs = 0; page.on("request", r => { if (r.url().endsWith("/api/react")) runs++; });
  await page.route("**/api/react", route => route.fulfill({ status: 500, json: { error: "Must not generate" } }));
  await page.addInitScript(saved => {
    localStorage.setItem("100-reactions:history:v1", JSON.stringify({ version: 1, entries: [saved] }));
    const original = CanvasRenderingContext2D.prototype.fillText;
    (window as unknown as { drawn: string[] }).drawn = [];
    CanvasRenderingContext2D.prototype.fillText = function(text, ...args) { (window as unknown as { drawn: string[] }).drawn.push(text); return original.call(this, text, ...args); };
  }, saved);
  await page.goto("/"); await expect(page.locator(".crowd-impact")).toHaveCount(0);
  const before = await page.evaluate(() => localStorage.getItem("100-reactions:history:v1"));
  await page.getByRole("button", { name: "History", exact: true }).click();
  await expect(page.locator(".history-impact")).toHaveText("Crowd Impact · 50 / 100");
  await page.getByRole("button", { name: `Reopen: ${saved.event}`, exact: true }).click();
  await checkReplay();
  // Reopening the same snapshot must replay too, without changing its ID/data.
  await page.getByRole("button", { name: "History", exact: true }).click();
  await page.getByRole("button", { name: `Reopen: ${saved.event}`, exact: true }).click();
  await checkReplay();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await expect(page.locator(".impact-summary:visible")).toContainText("40 strong reactions");
  await expect(page.locator(".impact-summary:visible")).toContainText("20 quiet");
  const cardColors = await page.locator(".person:visible").evaluateAll(cards => [...new Set(cards.map(card => getComputedStyle(card).backgroundColor))]);
  expect(cardColors).toEqual(["rgb(255, 255, 255)"]);
  await page.getByText("How is this scored?", { exact: true }).click();
  await expect(page.locator(".impact-details caption:visible")).toHaveText("This crowd’s points: 200 ÷ 4 = 50");
  await expect(page.locator(".impact-details tbody tr:visible")).toHaveCount(5);
  await page.locator(".crowd-impact:visible").screenshot({ path: `work/impact-${info.project.name}.png` });
  await page.getByRole("button", { name: "Group reactions", exact: true }).click();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await page.getByRole("button", { name: "Share this reaction", exact: true }).click();
  await expect(page.getByRole("link", { name: "Save preview image", exact: true })).toBeVisible();
  const drawn = await page.evaluate(() => (window as unknown as { drawn: string[] }).drawn);
  expect(drawn).toContain("Crowd Impact 50 / 100");
  expect(drawn).toContain("10 featured people · A fictional crowd, not a poll");
  const download = page.waitForEvent("download"); await page.getByRole("link", { name: "Save preview image", exact: true }).click();
  await (await download).saveAs(`work/impact-share-${info.project.name}.png`);
  await page.getByRole("button", { name: "Close sharing" }).click();
  expect(await page.evaluate(() => localStorage.getItem("100-reactions:history:v1"))).toBe(before);
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await nav.getByRole("link", { name: "Gallery", exact: true }).click();
  await expect(page.locator(".gallery-impact")).toContainText("50 / 100");
  await page.locator(".gallery-card").click();
  await checkReplay();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await nav.getByRole("link", { name: "Leaderboard", exact: true }).click();
  await expect(page.locator(".leaderboard-controls")).toBeVisible();
  await checkReplay();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await expect(page.locator(".entry-meta")).toContainText("8 claps");
  expect(runs).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("score follows the completed result through draft edits, pending runs, and failures", async ({ page }) => {
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 3, available: true, reason: null } } }));
  let calls = 0; let release: () => void = () => {};
  const pause = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/react", async route => {
    calls++;
    if (calls === 3) { await route.fulfill({ status: 502, json: { error: "A test failure" } }); return; }
    if (calls === 2) await pause;
    await route.fulfill({ json: { ...route.request().postDataJSON(), reactions: people.map(p => ({ personId: p.id, reactionId: calls === 1 ? "happy" : "heartbroken" })) } });
  });
  await page.goto("/");
  await page.getByRole("textbox").fill("First event"); await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await page.getByRole("textbox").fill("Second event");
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".impact-overview .eyebrow:visible")).toHaveText("PREVIOUS CROWD IMPACT");
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100"); release();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "100 out of 100");
  await page.getByRole("textbox").fill("Failed event"); await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".error[role=alert]")).toContainText("A test failure");
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "100 out of 100");
  await expect(page.locator(".event-result")).toContainText("Second event");
});
