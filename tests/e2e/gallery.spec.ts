import { expect, test, type Page } from "@playwright/test";
import people from "../../src/data/people.json";
import palette from "../../src/data/reactions.json";
import type { GalleryEntry } from "../../src/lib/gallery";

const fixtures = (): GalleryEntry[] => ["A city gives everyone a garden.", "Libraries stay open all night.", "Everyone can talk to animals."].map((event, i) => ({
  id: "saved-" + i, publishedAt: `2026-09-18T0${i}:00:00Z`, claps: i === 1 ? 4 : 0, yourClaps: 0,
  result: { requestId: "saved-" + i, event, reactions: people.map((p, j) => ({ personId: p.id, reactionId: palette[(j + i) % 100].id })) },
}));

async function mockCollection(page: Page, options: { failVoteOnce?: boolean; empty?: boolean; failLoadOnce?: boolean } = {}) {
  const entries = options.empty ? [] : fixtures(); const actions = new Set<string>(); let votes = 0; let loadRecovered = false;
  await page.route("**/api/history-backup", (route) => route.fulfill({ json: { saved: 0 } }));
  await page.route("**/api/gallery", async (route) => {
    if (route.request().method() === "GET") {
      if (options.failLoadOnce && !loadRecovered) { await route.fulfill({ status: 503, json: {} }); return; }
      await route.fulfill({ json: { entries } }); return;
    }
    votes++;
    const { entryId, actionId } = route.request().postDataJSON(); const entry = entries.find((e) => e.id === entryId)!;
    if (!actions.has(actionId) && entry.yourClaps < 50) { actions.add(actionId); entry.claps++; entry.yourClaps++; }
    if (options.failVoteOnce && votes === 1) { await route.abort(); return; }
    await route.fulfill({ json: { ...entry, accepted: true } });
  });
  return { entries, get votes() { return votes; }, recoverLoad() { loadRecovered = true; } };
}

test("Gallery and Leaderboard share saved crowds; navigation preserves Play and exact reactions", async ({ page }, testInfo) => {
  await mockCollection(page); let jevCalls = 0;
  await page.route("**/api/react", (route) => { jevCalls++; return route.fulfill({ json: { ...route.request().postDataJSON(), reactions: people.map((p) => ({ personId: p.id, reactionId: "happy" })) } }); });
  await page.goto("/");
  await page.getByRole("textbox").fill("My original event"); await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".event-result")).toContainText("My original event");
  await page.getByRole("textbox").fill("My unfinished next event");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Gallery", exact: true }).click();
  await expect(page.locator(".gallery-card")).toHaveCount(3);
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Gallery", exact: true })).toHaveAttribute("aria-current", "page");
  await page.screenshot({ path: `work/gallery-${testInfo.project.name}.png`, fullPage: true });
  await page.locator(".gallery-card").first().click();
  await expect(page.locator(".entry-hero h1")).toHaveText(fixtures()[0].result.event);
  const labels = await page.locator(".saved-crowd .person").evaluateAll((nodes) => nodes.map((n) => n.getAttribute("aria-label")));
  expect(labels).toEqual(people.map((p, i) => `${p.role}: ${palette[i].meaning}`));
  await page.locator(".saved-crowd").getByRole("button", { name: "Meet Mom", exact: true }).click();
  await expect(page.locator(".saved-crowd .person-dialog")).toContainText(fixtures()[0].result.event);
  await page.getByRole("button", { name: "Close person" }).click();
  await page.getByRole("button", { name: "Next crowd", exact: true }).first().click();
  await expect(page.locator(".entry-hero h1")).toHaveText(fixtures()[1].result.event);
  await page.goBack(); await expect(page.locator(".entry-hero h1")).toHaveText(fixtures()[0].result.event);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Leaderboard", exact: true }).click();
  await expect(page.locator(".entry-hero h1")).toHaveText(fixtures()[1].result.event);
  await expect(page.locator(".rank-position")).toHaveText("#1 of 3");
  await expect(page.getByRole("button", { name: "Previous crowd" })).toBeDisabled();
  await page.screenshot({ path: `work/leaderboard-${testInfo.project.name}.png`, fullPage: true });
  await page.getByRole("link", { name: "Back to my crowd" }).click();
  await expect(page.getByRole("textbox")).toHaveValue("My unfinished next event");
  await expect(page.locator(".event-result")).toContainText("My original event"); expect(jevCalls).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("rapid claps stop at fifty, persist across routes and reload, and ranks stay stable until refreshed", async ({ page }, testInfo) => {
  const state = await mockCollection(page); await page.goto("/leaderboard");
  await expect(page.locator(".rank-position")).toHaveText("#1 of 3");
  await page.getByRole("button", { name: "Next crowd", exact: true }).first().click();
  await expect(page.locator(".rank-position")).toHaveText("#2 of 3");
  await page.getByRole("button", { name: "Give a clap" }).evaluate((button) => { for (let i = 0; i < 55; i++) (button as HTMLButtonElement).click(); });
  await expect(page.locator(".clap-allowance")).toHaveText("All 50 claps given. A standing ovation.");
  expect(state.votes).toBe(50); await expect(page.getByRole("button", { name: "Give a clap" })).toBeDisabled();
  await expect(page.locator(".rank-position")).toHaveText("#2 of 3");
  await page.locator(".applause").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `work/claps-${testInfo.project.name}.png` });
  await page.getByRole("button", { name: "Refresh ranking" }).click();
  await expect(page.locator(".rank-position")).toHaveText("#1 of 3");
  await expect(page.locator(".entry-hero h1")).toHaveText(fixtures()[0].result.event);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Gallery", exact: true }).click();
  await page.locator(".gallery-card").first().click();
  await expect(page.getByRole("button", { name: "Give a clap" })).toBeDisabled();
  await page.reload(); await expect(page.locator(".clap-allowance")).toContainText("All 50");
  await page.getByRole("button", { name: "Next crowd", exact: true }).first().click();
  await expect(page.locator(".clap-allowance")).toHaveText("0 / 50 claps given");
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
  await expect(page.getByRole("heading", { name: "The collection starts here." })).toBeVisible();
  await page.goto("/gallery?entry=missing"); await expect(page.getByRole("heading", { name: "This crowd has left the collection." })).toBeVisible();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "About", exact: true }).click();
  await expect(page.locator(".project-cards a")).toHaveCount(4);
  expect(await page.locator(".project-cards a").evaluateAll((links) => links.map((a) => a.getAttribute("href")))).toEqual(["https://trolleygame.com/", "https://trolleygame.com/study", "https://mondoclock.com/", "https://the-abundance-trap.com/"]);
  await page.screenshot({ path: `work/about-${testInfo.project.name}.png`, fullPage: true });
});

// UI fixtures never consume or depend on the owner’s local allowance.
test.beforeEach(async ({ page }) => {
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 3, available: true, reason: null } } }));
});
