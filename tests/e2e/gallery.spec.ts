import { openNavigation } from "./helpers/navigation";
import { expectResultEvent } from "./helpers/result";
import { checkPersonPreview } from "./helpers/person-preview";
import { expect, test, type Page } from "@playwright/test";
import people from "../../src/data/people.json";
import palette from "../../src/data/reactions.json";
import type { GalleryEntry } from "../../src/lib/gallery";
import { leaderboardPage } from "../../src/lib/leaderboard-page";

const fixtures = (): GalleryEntry[] => ["A city gives everyone a garden.", "Libraries stay open all night.", "Everyone can talk to animals."].map((event, i) => ({
  id: "saved-" + i, publishedAt: `2026-09-18T0${i}:00:00Z`, claps: i === 1 ? 4 : 0, yourClaps: 0,
  result: { requestId: "saved-" + i, event, reactions: people.map((p, j) => ({ personId: p.id, reactionId: palette[(j + i) % 100].id })) },
}));

for (const route of ["/leaderboard", "/gallery?entry=saved-0"]) {
  test(`person preview follows input capability on ${route}`, async ({ page, isMobile }) => {
    await mockCollection(page);
    await page.goto(route);
    await checkPersonPreview(page, isMobile);
  });
}

async function mockCollection(page: Page, options: { failVoteOnce?: boolean; empty?: boolean; failLoadOnce?: boolean } = {}) {
  const entries = options.empty ? [] : fixtures(); const actions = new Set<string>(); let votes = 0; let loadRecovered = false;
  await page.route(/\/api\/(gallery|leaderboard)(\?.*)?$/, async (route) => {
    if (route.request().method() === "GET") {
      if (options.failLoadOnce && !loadRecovered) { await route.fulfill({ status: 503, json: {} }); return; }
      const url = new URL(route.request().url());
      await route.fulfill({ json: url.pathname.endsWith("leaderboard") ? leaderboardPage(entries, url.searchParams.get("sort") === "claps" ? "claps" : "impact", url.searchParams.get("entry")) : { entries } }); return;
    }
    votes++;
    const body = route.request().postDataJSON(); const entryId = body.entryId ?? body.runId; const { actionId } = body; const entry = entries.find((e) => e.id === entryId)!;
    if (!actions.has(actionId) && entry.yourClaps < 50) { actions.add(actionId); entry.claps++; entry.yourClaps++; }
    if (options.failVoteOnce && votes === 1) { await route.abort(); return; }
    await route.fulfill({ json: { ...entry, accepted: true } });
  });
  return { entries, get votes() { return votes; }, recoverLoad() { loadRecovered = true; } };
}

test("Gallery and Leaderboard share saved crowds; navigation preserves Play and exact reactions", async ({ page }, testInfo) => {
  async function expectPreviousCrowd(index: number) {
    const faces = await page.locator(".saved-crowd .crowd-grid").evaluate(grid => {
      const animations = grid.getAnimations({ subtree: true });
      animations.forEach(animation => { animation.pause(); animation.currentTime = 0; });
      const faces = Array.from(grid.querySelectorAll(".emoji"), el => ({
        emoji: getComputedStyle(el, "::before").content.slice(1, -1),
        opacity: getComputedStyle(el, "::before").opacity,
      }));
      animations.forEach(animation => animation.finish());
      return faces;
    });
    expect(faces).toEqual(people.map((_, j) => ({ emoji: palette[(j + index) % 100].emoji, opacity: "1" })));
  }
  await mockCollection(page); let jevCalls = 0;
  await page.route("**/api/react", (route) => { jevCalls++; return route.fulfill({ json: { ...route.request().postDataJSON(), reactions: people.map((p) => ({ personId: p.id, reactionId: "happy" })) } }); });
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("textbox").fill("My original event"); await page.getByRole("button", { name: "Show their reactions" }).click();
  await expectResultEvent(page, "My original event");
  await page.getByRole("textbox").fill("My unfinished next event");
  await openNavigation(page);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Gallery", exact: true }).click();
  await expect(page.locator(".gallery-card")).toHaveCount(3);
  await expect(page.locator(".site-nav a[aria-current=page]")).toHaveText("Gallery");
  await page.screenshot({ path: `work/gallery-${testInfo.project.name}.png`, fullPage: true });
  await page.locator(".gallery-card").first().click();
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(fixtures()[0].result.event);
  const labels = await page.locator(".saved-crowd .person").evaluateAll((nodes) => nodes.map((n) => n.getAttribute("aria-label")));
  expect(labels).toEqual(people.map((p, i) => `${p.role}: ${palette[i].meaning}`));
  await page.locator(".saved-crowd").getByRole("button", { name: "Meet Mom", exact: true }).click();
  await expect(page.locator(".saved-crowd .person-dialog")).not.toContainText(fixtures()[0].result.event);
  await expect(page.locator(".saved-crowd .person-dialog .person-meaning")).toHaveText(palette[0].meaning);
  await page.getByRole("button", { name: "Close person" }).click();
  await page.getByRole("button", { name: "Next crowd", exact: true }).first().click();
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(fixtures()[1].result.event);
  await expectPreviousCrowd(0);
  await page.goBack(); await expect(page.locator(".entry-hero .entry-title")).toHaveText(fixtures()[0].result.event);
  await expectPreviousCrowd(1);
  const lowerPager = page.getByRole("navigation", { name: "Gallery navigation after reactions", exact: true });
  await lowerPager.getByRole("button", { name: "Next crowd", exact: true }).click();
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(fixtures()[1].result.event);
  await expect(page.locator(".collection-viewer")).toBeFocused();
  await expect(lowerPager).toContainText("02 of 3");
  await lowerPager.getByRole("button", { name: "Previous crowd", exact: true }).click();
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(fixtures()[0].result.event);
  await openNavigation(page);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Leaderboard", exact: true }).click();
  await page.getByRole("button", { name: "Most applauded", exact: true }).click();
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(fixtures()[1].result.event);
  await expect(page.locator(".rank-position")).toHaveText("#1");
  await expect(page.locator(".viewer-bottom")).toHaveCount(0);
  await page.getByRole("navigation", { name: "Leaderboard navigation", exact: true }).getByRole("button", { name: "Next crowd", exact: true }).click();
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(fixtures()[0].result.event);
  await expectPreviousCrowd(1);
  await expect(page.getByRole("link", { name: "Browse Gallery", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Back to play", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Refresh ranking" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Share this reaction", exact: true })).toHaveCount(1);
  await page.locator(".crowd-impact").getByRole("button", { name: "Share this reaction" }).click();
  await expect(page.getByRole("dialog").locator(".share-event")).toHaveText(fixtures()[0].result.event);
  await page.keyboard.press("Escape");
  await page.getByRole("navigation", { name: "Leaderboard navigation", exact: true }).getByRole("button", { name: "Previous crowd", exact: true }).click();
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(fixtures()[1].result.event);
  await expectPreviousCrowd(0);
  await expect(page.getByRole("navigation", { name: "Leaderboard navigation", exact: true }).getByRole("button", { name: "Previous crowd" })).toBeDisabled();
  await page.screenshot({ path: `work/leaderboard-${testInfo.project.name}.png`, fullPage: true });
  await openNavigation(page);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Play", exact: true }).click();
  await expect(page.getByRole("textbox")).toHaveValue("My unfinished next event");
  await expectResultEvent(page, "My original event"); expect(jevCalls).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("rapid claps stop at fifty, persist across routes and reload, and ranks stay stable until refreshed", async ({ page }, testInfo) => {
  const state = await mockCollection(page); await page.goto("/leaderboard?sort=claps");
  await expect(page.locator(".rank-position")).toHaveText("#1");
  await page.getByRole("button", { name: "Next crowd", exact: true }).first().click();
  await expect(page.locator(".rank-position")).toHaveText("#2");
  await page.getByRole("button", { name: "Give a clap" }).evaluate((button) => { for (let i = 0; i < 55; i++) (button as HTMLButtonElement).click(); });
  await expect(page.locator(".clap-allowance")).toHaveText("50 / 50 claps given");
  expect(state.votes).toBe(50); await expect(page.getByRole("button", { name: "Give a clap" })).toBeDisabled();
  await expect(page.locator(".rank-position")).toHaveText("#2");
  await page.locator(".applause").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `work/claps-${testInfo.project.name}.png` });
  await page.goto("/leaderboard?sort=claps");
  await expect(page.locator(".rank-position")).toHaveText("#1");
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(fixtures()[0].result.event);
  await openNavigation(page);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Gallery", exact: true }).click();
  await page.locator(".gallery-card").first().click();
  await expect(page.getByRole("button", { name: "Give a clap" })).toBeDisabled();
  await page.reload(); await expect(page.locator(".clap-allowance")).toContainText("50 / 50 claps given");
  await page.getByRole("button", { name: "Next crowd", exact: true }).first().click();
  await expect(page.locator(".clap-allowance")).toHaveText("0 / 50 claps given");
});

test("Leaderboard views reorder saved crowds, preserve URLs and applause, and leave Gallery editorial", async ({ page }, testInfo) => {
  const state = await mockCollection(page); let jevCalls = 0;
  await page.route("**/api/react", route => { jevCalls++; return route.abort(); });
  state.entries.forEach((entry, i) => {
    entry.result.reactions = people.map(p => ({ personId: p.id, reactionId: ["neutral", "happy", "heartbroken"][i] }));
  });
  const originalResults = structuredClone(state.entries.map(entry => entry.result));
  await page.goto("/leaderboard");
  const applause = page.getByRole("button", { name: "Most applauded", exact: true });
  const impact = page.getByRole("button", { name: "Top reaction scores", exact: true });
  await expect(impact).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(state.entries[2].result.event);
  await applause.click();
  await expect(page).toHaveURL(/sort=claps$/);
  await page.reload();
  await expect(applause).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(state.entries[1].result.event);
  await expect(page.locator(".entry-hero .entry-meta")).toHaveCount(0);
  await expect(page.locator(".applause")).toContainText("4 claps");
  await expect(page.getByRole("region", { name: "Reaction score", exact: true })).toContainText("50");
  await expect(page.locator(".clap-reaction-score")).toHaveText("REACTION SCORE50/100");
  await impact.focus(); await page.keyboard.press("Enter");
  await expect(impact).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".clap-reaction-score")).toHaveText("REACTION SCORE100/100");
  await page.locator(".applause-compact").screenshot({ path: `work/leaderboard-score-claps-${testInfo.project.name}.png` });
  await expect(page.locator(".rank-position")).toHaveText("#1");
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(state.entries[2].result.event);
  await expect(page.locator(".entry-hero .entry-meta")).toHaveCount(0);
  await expect(page.locator(".applause")).toContainText("0 claps");
  await expect(page.getByRole("region", { name: "Reaction score", exact: true })).toContainText("100");
  await page.screenshot({ path: `work/leaderboard-impact-${testInfo.project.name}.png` });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Give a clap" }).click();
  await expect(page.locator(".clap-allowance")).toHaveText("1 / 50 claps given");
  await page.getByRole("button", { name: "Next crowd", exact: true }).first().click();
  await expect(page).toHaveURL(/sort=impact&entry=saved-1/);
  await expect(page.locator(".rank-position")).toHaveText("#2");
  await page.reload();
  await expect(impact).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(state.entries[1].result.event);
  await applause.click();
  await expect(page.locator(".rank-position")).toHaveText("#1");
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(state.entries[1].result.event);
  await page.goBack();
  await expect(impact).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".rank-position")).toHaveText("#2");
  await page.goto("/leaderboard?sort=impact");
  await expect(page).toHaveURL(/\/leaderboard\?sort=impact$/);
  await expect(page.locator(".entry-hero .entry-title")).toHaveText(state.entries[2].result.event);
  await expect(page.locator(".clap-allowance")).toHaveText("1 / 50 claps given");
  await openNavigation(page);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Gallery", exact: true }).click();
  await expect(page.locator(".gallery-card h2")).toHaveText(state.entries.map(entry => entry.result.event));
  await page.locator(".gallery-card").last().click();
  await expect(page.locator(".clap-allowance")).toHaveText("1 / 50 claps given");
  expect(state.entries.map(entry => entry.result)).toEqual(originalResults);
  expect(jevCalls).toBe(0);
});

test("uncertain clap delivery retries the same action without another vote; loading errors recover", async ({ page }) => {
  const state = await mockCollection(page, { failVoteOnce: true, failLoadOnce: true });
  await page.goto("/gallery"); await expect(page.getByRole("button", { name: "Try again", exact: true })).toBeVisible(); state.recoverLoad(); await page.getByRole("button", { name: "Try again", exact: true }).click();
  await page.locator(".gallery-card").first().click();
  await page.getByRole("button", { name: "Give a clap" }).click();
  await page.getByRole("button", { name: "Retry saving claps" }).click();
  await expect(page.locator(".clap-allowance")).toHaveText("1 / 50 claps given");
  expect(state.votes).toBe(2); expect(state.entries[0].claps).toBe(1);
});

test("empty and missing entries are clear; About contains the four selected projects", async ({ page }, testInfo) => {
  await mockCollection(page, { empty: true }); await page.goto("/gallery");
  await expect(page.getByRole("heading", { name: "No crowds yet." })).toBeVisible();
  await page.goto("/gallery?entry=missing"); await expect(page.getByRole("heading", { name: "This crowd has left the collection." })).toBeVisible();
  await openNavigation(page);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "About", exact: true }).click();
  await expect(page.locator(".project-cards a")).toHaveCount(4);
  expect(await page.locator(".project-cards a").evaluateAll((links) => links.map((a) => a.getAttribute("href")))).toEqual(["https://trolleygame.com/", "https://trolleygame.com/study", "https://mondoclock.com/", "https://the-abundance-trap.com/"]);
  await page.screenshot({ path: `work/about-${testInfo.project.name}.png`, fullPage: true });
});

// UI fixtures never consume or depend on the owner’s local allowance.
test.beforeEach(async ({ page }) => {
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 10, available: true, reason: null } } }));
});

test("rank badge fits two digits and arrows retain touch targets and end boundaries", async ({ page }, testInfo) => {
  const state = await mockCollection(page);
  const seed = state.entries[0];
  state.entries.splice(0, state.entries.length, ...Array.from({ length: 12 }, (_, i) => ({
    ...seed, id: `rank-${i}`, claps: 12 - i,
    result: { ...seed.result, requestId: `rank-${i}` },
  })));
  await page.goto("/leaderboard?sort=claps&entry=rank-9");
  const navigation = page.getByRole("navigation", { name: "Leaderboard navigation", exact: true });
  const badge = navigation.locator(".rank-position");
  await expect(badge).toHaveText("#10");
  const size = await badge.boundingBox();
  expect(size!.width).toBe(size!.height);
  for (const button of await navigation.getByRole("button").all()) {
    const target = await button.boundingBox();
    expect(target!.width).toBeGreaterThanOrEqual(48);
    expect(target!.height).toBeGreaterThanOrEqual(48);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator(".collection-controls").screenshot({ path: `work/rank-circle-${testInfo.project.name}.png` });
  await navigation.getByRole("button", { name: "Next crowd" }).click();
  await expect(badge).toHaveText("#11");
  await navigation.getByRole("button", { name: "Next crowd" }).click();
  await expect(badge).toHaveText("#12");
  await expect(navigation.getByRole("button", { name: "Next crowd" })).toBeDisabled();
  await navigation.getByRole("button", { name: "Previous crowd" }).click();
  await expect(badge).toHaveText("#11");
});
