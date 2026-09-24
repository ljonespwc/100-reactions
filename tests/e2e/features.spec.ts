import { expectResultEvent } from "./helpers/result";
import { expect, test } from "@playwright/test";
import people from "../../src/data/people.json";
import palette from "../../src/data/reactions.json";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/react", (route) => route.fulfill({ json: { ...route.request().postDataJSON(),
    reactions: people.map((p, i) => ({ personId: p.id, reactionId: palette[i].id })),
  } }));
});

test("person cards navigate, wrap, swipe and return focus; Spotlight persists with ten-pin limit", async ({ page }, testInfo) => {
  await page.goto("/?crowd=everyday-people");
  await expect(page.locator(".pin-hint")).toHaveText("Keep your favourites in view. Choose a person to pin them.");
  const trigger = page.getByRole("button", { name: "Meet Mom", exact: true });
  await trigger.click();
  const card = page.locator(".person-dialog");
  await expect(card.getByRole("heading", { name: "Mom", exact: true })).toBeVisible();
  await expect(card).toContainText(people[0].profile);
  await expect(card).toContainText("Awaiting an event");
  await expect(card.locator(".person-reaction-count")).toHaveCount(0);
  await card.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(card).toContainText("100 of 100");
  await page.keyboard.press("ArrowRight");
  await expect(card).toContainText("1 of 100");
  await card.evaluate((element) => {
    element.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [new Touch({ identifier: 0, target: element, clientX: 260, clientY: 300 })] }));
    element.dispatchEvent(new TouchEvent("touchend", { bubbles: true, changedTouches: [new Touch({ identifier: 0, target: element, clientX: 100, clientY: 305 })] }));
  });
  await expect(card).toContainText("2 of 100");
  await page.keyboard.press("ArrowLeft");
  for (let i = 0; i < 10; i++) {
    await card.getByRole("button", { name: "Add to your front row", exact: true }).click();
    await card.getByRole("button", { name: "Next", exact: true }).click();
  }
  await card.getByRole("button", { name: "Add to your front row", exact: true }).click();
  await expect(card).toContainText("Unpin someone to add another.");
  await page.screenshot({ path: `work/person-card-${testInfo.project.name}.png` });
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("heading", { name: "Your front row", exact: true })).toBeVisible();
  await expect(page.locator(".spotlight-heading")).toContainText("10/10 pinned");
  await expect(page.locator(".pin-hint")).toHaveCount(0);
  await expect(page.locator(".spotlight-person")).toHaveCount(10);
  await page.reload();
  await expect(page.locator(".spotlight-person")).toHaveCount(10);
  await page.getByRole("textbox").fill("An event for everyone");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".spotlight-open").nth(1)).toContainText("Feels happy about the news");
  await page.getByRole("button", { name: "Unpin Mom", exact: true }).click();
  await expect(page.locator(".spotlight-person")).toHaveCount(9);
  await page.reload();
  await expect(page.locator(".spotlight-person")).toHaveCount(9);
});

test("grouping preserves 100 people, canonical card navigation and mode across runs without extra calls", async ({ page }, testInfo) => {
  async function expectSettledFaces() {
    const faces = await page.locator(".emoji-current").evaluateAll(nodes => nodes.map(node => ({
      animation: getComputedStyle(node).animationName,
      opacity: getComputedStyle(node).opacity,
    })));
    expect(faces).toEqual(people.map(() => ({ animation: "none", opacity: "1" })));
  }
  let calls = 0;
  page.on("request", (request) => { if (request.url().endsWith("/api/react")) calls++; });
  await page.goto("/?crowd=everyday-people");
  await expect(page.getByRole("button", { name: "Group reactions", exact: true })).toBeDisabled();
  await page.getByRole("textbox").fill("A range of reactions");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.getByRole("status")).toContainText("100 reactions ready");
  await page.getByRole("button", { name: "Group reactions", exact: true }).click();
  await expect(page.locator(".group-heading")).toHaveCount(10);
  await expectSettledFaces();
  await page.getByRole("button", { name: "People order", exact: true }).click();
  await expectSettledFaces();
  await page.getByRole("button", { name: "Group reactions", exact: true }).click();
  await expectSettledFaces();
  expect(await page.locator(".group-heading").evaluateAll((nodes) => nodes.reduce((sum, n) => sum + Number((n as HTMLElement).dataset.groupCount), 0))).toBe(100);
  await expect(page.locator(".person")).toHaveCount(100);
  await page.getByRole("button", { name: "Meet Volunteer", exact: true }).click();
  await expect(page.locator(".person-dialog").getByRole("heading", { name: "Volunteer", exact: true })).toBeVisible();
  await page.locator(".person-dialog").getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator(".person-dialog")).toContainText("1 of 100");
  await page.getByRole("button", { name: "Close person" }).click();
  await page.screenshot({ path: `work/groups-${testInfo.project.name}.png`, fullPage: true });
  expect(calls).toBe(1);
  await page.getByRole("textbox").fill("A second event");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expectResultEvent(page, "A second event");
  await expect(page.locator(".emoji-current").first()).toHaveCSS("animation-name", "ripple-in");
  await expect(page.getByRole("button", { name: "Group reactions", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "People order", exact: true }).click();
  expect(await page.locator(".person").evaluateAll((nodes) => nodes.map((n) => (n as HTMLElement).dataset.personId))).toEqual(people.map((p) => p.id));
  expect(await page.locator(".person").first().evaluate((n) => n.getAnimations().length)).toBe(0);
  expect(calls).toBe(2);
});

test("preview includes six contrasting saved roles and full long events, excluding unsent drafts", async ({ page }, testInfo) => {
  let calls = 0;
  page.on("request", (request) => { if (request.url().endsWith("/api/react")) calls++; });
  const event = "A very long event with details. ".repeat(40).slice(0, 1000).trim();
  expect(Array.from(event)).toHaveLength(1000);
  await page.addInitScript(({ event, people, palette }) => {
    localStorage.setItem("100-reactions:history:v1", JSON.stringify({ version: 1, entries: [{ requestId: "legacy-long", event, savedAt: new Date().toISOString(), reactions: people.map((p, i) => ({ personId: p.id, reactionId: palette[i].id })) }] }));
  }, { event, people, palette });
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await page.getByRole("button", { name: `Reopen: ${event}`, exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Saved reactions restored");
  await page.getByRole("textbox").fill("An unsent draft that must not appear");
  for (const mode of ["people", "groups"]) {
    if (mode === "groups") await page.getByRole("button", { name: "Group reactions", exact: true }).click();
    await page.getByRole("button", { name: "Share this reaction", exact: true }).first().click();
    const modal = page.locator(".share-dialog[open]");
    await expect(modal.locator(".share-event")).toHaveText(event);
    await expect(modal.locator(".share-person")).toHaveCount(6);
    await expect(modal).not.toContainText("An unsent draft");
    expect(await modal.locator(".share-event").evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
    await expect(modal.getByRole("link", { name: "Save preview image" })).toHaveCount(0);
    expect(await modal.locator(".share-person img").evaluateAll(nodes => nodes.every(n => (n as HTMLImageElement).getAttribute("src")?.startsWith("/emoji-preview/")))).toBe(true);
    await modal.locator(".share-person").last().scrollIntoViewIfNeeded();
    await expect(modal.locator(".share-person").last()).toBeVisible();
    await expect(modal.getByRole("button", {name: "Copy link", exact: true})).toBeInViewport();
    expect(await modal.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await modal.screenshot({ path: `work/share-${mode}-${testInfo.project.name}.png` });
    await page.getByRole("button", { name: "Close sharing" }).click();
  }
  expect(calls).toBe(0);
});

test("failed link creation retries and native-share cancellation preserves the preview", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "canShare", { value: () => true, configurable: true });
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => { throw new Error("Clipboard blocked"); } }, configurable: true });
    Object.defineProperty(navigator, "share", { value: async () => { throw new DOMException("Cancelled", "AbortError"); }, configurable: true });
  });
  let attempts = 0;
  await page.route("**/api/shares", route => attempts++ === 0 ? route.fulfill({status: 503, json: {error: "Please try again."}}) : route.fulfill({json:{url:"http://127.0.0.1:3100/s/11111111111111111111111111111111",localOnly:true}}));
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("textbox").fill("Export this crowd");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await page.getByRole("button", { name: "Share this reaction", exact: true }).first().click();
  await page.getByRole("button", { name: "Share", exact: true }).click();
  await expect(page.locator(".share-dialog[open]").getByRole("status")).toContainText("Please try again.");
  await page.getByRole("button", { name: "Share", exact: true }).click();
  await expect(page.locator(".share-dialog[open]").getByRole("status")).toBeEmpty();
  await expect(page.locator(".share-event")).toHaveText("Export this crowd");
  await page.getByRole("button", { name: "Copy link", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Share link", exact: true })).toHaveValue("http://127.0.0.1:3100/s/11111111111111111111111111111111");
  expect(attempts).toBe(2);
  await page.getByRole("button", { name: "Close sharing" }).click();
  await expectResultEvent(page, "Export this crowd");
});

test("Spotlight still works when browser storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Blocked", "SecurityError"); };
  });
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("button", { name: "Meet Mom", exact: true }).click();
  await page.getByRole("button", { name: "Add to your front row", exact: true }).click();
  await expect(page.locator(".person-dialog")).toContainText("Your pins will last for this visit");
  await page.getByRole("button", { name: "Close person" }).click();
  await expect(page.locator(".spotlight-person")).toHaveCount(1);
});

// UI fixtures never consume or depend on the owner’s local allowance.
test.beforeEach(async ({ page }) => {
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 10, available: true, reason: null } } }));
});

test("person previews require hover support; touch opens the modal without a tooltip", async ({ page, isMobile }) => {
  await page.goto("/?crowd=everyday-people");
  const mom = page.getByRole("button", { name: "Meet Mom", exact: true });
  const dad = page.getByRole("button", { name: "Meet Dad", exact: true });
  if (isMobile) {
    for (const viewport of [{ width: 390, height: 844 }, { width: 1024, height: 1366 }]) {
      await page.setViewportSize(viewport);
      await page.keyboard.press("Tab");
      await mom.focus();
      await expect(page.locator('.person[data-person-id="p001"] .person-context')).toBeHidden();
      await mom.hover();
      await expect(page.locator('.person[data-person-id="p001"] .person-context')).toBeHidden();
      await mom.tap();
      await expect(page.locator(".person-dialog")).toBeVisible();
      await expect(page.locator('.person[data-person-id="p001"] .person-context')).toBeHidden();
      await page.getByRole("button", { name: "Close person", exact: true }).tap();
      await expect(page.locator('.person[data-person-id="p001"] .person-context')).toBeHidden();
    }
    return;
  }
  await mom.click();
  await page.getByRole("button", { name: "Close person", exact: true }).click();
  await expect(mom).toBeFocused();
  await dad.hover();
  await expect(page.locator('.person[data-person-id="p001"] .person-context')).toBeHidden();
  await expect(page.locator('.person[data-person-id="p002"] .person-context')).toBeVisible();
  await page.mouse.move(0, 0);
  await page.keyboard.press("Tab");
  await expect(dad).toBeFocused();
  await expect(page.locator('.person[data-person-id="p002"] .person-context')).toBeVisible();
});


test("person detail counts exact matching reactions without repeating the event or intensity", async ({ page }) => {
  const event = "A saved scenario for the simplified person modal.";
  await page.route(/\/api\/(gallery|leaderboard)(\?.*)?$/, route => route.fulfill({ json: { offset: 0, total: 1, previous: null, next: null, entries: [{ id: "person-counts", publishedAt: "2026-09-18T12:00:00Z", claps: 0, yourClaps: 0, result: { requestId: "person-counts", event, reactions: people.map((p, i) => ({ personId: p.id, reactionId: i === 0 ? "neutral" : i < 3 ? "happy" : "fired_up" })) } }] } }));
  await page.goto("/leaderboard");
  await page.getByRole("button", { name: "Meet Mom", exact: true }).click();
  const modal = page.locator(".person-dialog[open]");
  await expect(modal).not.toContainText(event);
  await expect(modal).not.toContainText("Reaction intensity");
  await expect(modal.locator(".person-reaction-count")).toHaveText("No one else reacted this way.");
  await modal.getByRole("button", { name: "Next", exact: true }).click();
  await expect(modal.locator(".person-reaction-count")).toHaveText("1 other person reacted this way.");
  await modal.getByRole("button", { name: "Next", exact: true }).click();
  await modal.getByRole("button", { name: "Next", exact: true }).click();
  await expect(modal.locator(".person-reaction-count")).toHaveText("96 others reacted this way.");
  await expect(modal).toContainText(people[3].profile);
});
