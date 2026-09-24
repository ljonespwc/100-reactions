import { openNavigation } from "./helpers/navigation";
import { expectResultEvent } from "./helpers/result";
import { expect, test } from "@playwright/test";
import people from "../../src/data/people.json";

const saved = { requestId: "old-crowd", event: "An event saved before scoring existed.", savedAt: "2026-09-18T12:00:00Z", reactions: people.map((p, i) => ({ personId: p.id, reactionId: ["neutral", "watching", "happy", "fired_up", "heartbroken"][i % 5] })) };
test.beforeEach(async ({ page }) => {
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 0, limit: 10, available: false, reason: "free_limit" } } }));
  await page.route(/\/api\/(gallery|leaderboard)(\?.*)?$/, route => route.fulfill({ json: { offset: 0, total: 1, previous: null, next: null, entries: [{ id: saved.requestId, publishedAt: saved.savedAt, result: saved, claps: 8, yourClaps: 0 }] } }));
});

test("old history, Gallery, Leaderboard and sharing agree without spending a run", async ({ page }, info) => {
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
  }, saved);
  await page.goto("/?crowd=everyday-people");
  await expect(page.getByRole("combobox", { name: "Choose your crowd" })).toHaveValue("everyday-people"); await expect(page.locator(".crowd-impact")).toHaveCount(0);
  await expect(page.locator(".result-row")).toHaveCount(0);
  await expect(page.locator(".play-controls").getByRole("button", { name: "Your history" })).toBeEnabled();
  await page.locator(".play-controls").screenshot({ path: `work/integrated-controls-empty-${info.project.name}.png` });
  const before = await page.evaluate(() => localStorage.getItem("100-reactions:history:v1"));
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await expect(page.locator(".history-impact")).toHaveText("Reaction score 50/100");
  await page.getByRole("button", { name: `Reopen: ${saved.event}`, exact: true }).click();
  const compact = page.getByRole("region", { name: "Reaction result", exact: true });
  await expect(compact).toContainText("50/100");
  await expect(compact.getByRole("button", { name: "Share this reaction" })).toBeEnabled();
  await expect(compact.getByRole("button", { name: "Join the leaderboard" })).toBeEnabled();
  expect(await compact.evaluate(el => getComputedStyle(el).position)).toBe("static");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator(".play-controls").screenshot({ path: `work/integrated-controls-result-${info.project.name}.png` });
  await expect(page.locator(".crowd-impact .impact-details summary")).toHaveText("How is this scored?");
  await checkReplay();
  // Reopening the same snapshot must replay too, without changing its ID/data.
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await page.getByRole("button", { name: `Reopen: ${saved.event}`, exact: true }).click();
  await checkReplay();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await expect(page.locator(".impact-summary")).toHaveCount(0);
  const cardColors = await page.locator(".person:visible").evaluateAll(cards => [...new Set(cards.map(card => getComputedStyle(card).backgroundColor))]);
  expect(cardColors).toEqual(["rgb(255, 255, 255)"]);
  await page.getByText("How is this scored?", { exact: true }).click();
  await expect(page.locator(".impact-details caption:visible")).toHaveText("This crowd’s points: 200 ÷ 4 = 50");
  await expect(page.locator(".impact-details tbody tr:visible")).toHaveCount(5);
  await page.locator(".crowd-impact:visible").screenshot({ path: `work/impact-${info.project.name}.png` });
  await page.getByRole("button", { name: "Group reactions", exact: true }).click();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await page.getByRole("button", { name: "Share this reaction", exact: true }).first().click();
  await expect(page.locator(".share-dialog[open] .share-event")).toHaveText(saved.event);
  await expect(page.locator(".share-dialog[open] .share-person")).toHaveCount(6);
  await page.getByRole("button", { name: "Close sharing" }).click();
  expect(await page.evaluate(() => localStorage.getItem("100-reactions:history:v1"))).toBe(before);
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await openNavigation(page);
  await nav.getByRole("link", { name: "Gallery", exact: true }).click();
  await expect(page.locator(".gallery-impact")).toHaveText("Reaction score 50/100");
  await page.locator(".gallery-card").click();
  await checkReplay();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await openNavigation(page);
  await nav.getByRole("link", { name: "Leaderboard", exact: true }).click();
  await expect(page.locator(".leaderboard-controls")).toBeVisible();
  await checkReplay();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await expect(page.locator(".applause-compact .clap-total")).toHaveText("8 claps");
  expect(runs).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("score follows the completed result through draft edits, pending runs, and failures", async ({ page }) => {
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 10, available: true, reason: null } } }));
  let calls = 0; let release: () => void = () => {};
  const pause = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/react", async route => {
    calls++;
    if (calls === 3) { await route.fulfill({ status: 502, json: { error: "A test failure" } }); return; }
    if (calls === 2) await pause;
    await route.fulfill({ json: { ...route.request().postDataJSON(), reactions: people.map(p => ({ personId: p.id, reactionId: calls === 1 ? "happy" : "heartbroken" })) } });
  });
  await page.goto("/?crowd=everyday-people");
  await expect(page.getByRole("combobox", { name: "Choose your crowd" })).toHaveValue("everyday-people");
  await page.getByRole("textbox").fill("First event"); await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await page.getByRole("textbox").fill("Second event");
  await expect(page.locator(".result-row-event p")).toHaveText("First event");
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".impact-overview .impact-title:visible")).toHaveText("PREVIOUS REACTION SCORE");
  await expect(page.locator(".result-row-event")).toContainText("Previous scenario");
  await expect(page.locator(".result-row-event p")).toHaveText("First event");
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "50 out of 100");
  await page.getByRole("textbox").fill("My next idea while waiting");
  release();
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "100 out of 100");
  await expect(page.locator(".result-row-event p")).toHaveText("Second event");
  await expect(page.getByRole("textbox")).toHaveValue("My next idea while waiting");
  await page.getByRole("textbox").fill("Failed event"); await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".error[role=alert]")).toContainText("A test failure");
  await expect(page.getByRole("textbox")).toHaveValue("Failed event");
  await expect(page.locator(".result-row-event p")).toHaveText("Second event");
  await expect(page.locator(".impact-number:visible")).toHaveAttribute("aria-label", "100 out of 100");
  await expectResultEvent(page, "Second event");
});
