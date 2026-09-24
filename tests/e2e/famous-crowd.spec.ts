import { expect, test } from "@playwright/test";
import { scoreCrowd } from "../../src/lib/impact";
import { crowdData } from "../../src/lib/crowd";
import { unlink } from "node:fs/promises";

const identity = { crowdId: "famous-people", crowdVersion: 2 };
const people = crowdData(identity).people;
const event = "Rabbits are now in charge of every government.";
const choices = ["furious", "worried", "thinking", "shocked"];
const saved = { ...identity, requestId: "famous-browser", event, reactions: people.map((p, i) => ({ personId: p.id, reactionId: choices[i % choices.length] })) };

test.beforeEach(async ({ page }) => {
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: false, user: null } }));
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 10, available: true, reason: null } } }));
  await page.route("**/api/leaderboard?runId=*", route => route.fulfill({ json: { eligible: true, state: "available", player: null } }));
  await page.route("**/api/react", route => route.fulfill({ status: 503, json: { error: "Unexpected generation" } }));
});

test("Famous people uses larger neutral portraits, scoped pins, 25-choice results and exact history replay", async ({ page }, info) => {
  let calls = 0;
  await page.route("**/api/react", async route => {
    calls++;
    const input = route.request().postDataJSON();
    expect(input.crowdId).toBe("famous-people");
    expect(input.crowdVersion).toBe(2);
    await route.fulfill({ json: { ...saved, requestId: input.requestId } });
  });
  await page.goto("/");
  const picker = page.getByRole("combobox", { name: "Choose your crowd" });
  await expect(picker.locator("option")).toHaveCount(3);
  await expect(picker.locator('[value="fictional-characters"]')).toBeDisabled();
  await expect(picker).toHaveValue("famous-people");
  await expect(page.locator(".person")).toHaveCount(17);
  await picker.selectOption("everyday-people");
  await expect(page.locator(".person")).toHaveCount(100);
  const small = await page.locator(".person").first().boundingBox();
  await picker.selectOption("famous-people");
  await expect(page.locator(".person")).toHaveCount(17);
  const large = await page.locator(".person").first().boundingBox();
  expect(large!.width).toBeGreaterThan(small!.width);
  await expect(page.locator(".emoji-current img")).toHaveCount(17);
  expect(await page.locator(".emoji-current img").evaluateAll(images => images.every(img => img.getAttribute("src")?.includes("neutral")))).toBe(true);
  await page.getByRole("button", { name: "Meet Sam Altman", exact: true }).click();
  await expect(page.locator(".person-nav")).toContainText("3 of 17");
  await page.getByRole("button", { name: "Add to your front row" }).click();
  await page.getByRole("button", { name: "Close person" }).click();
  await picker.selectOption("everyday-people");
  await expect(page.locator(".spotlight")).toHaveCount(0);
  await expect(page.locator(".person")).toHaveCount(100);
  await picker.selectOption("famous-people");
  await expect(page.locator(".spotlight-person")).toHaveCount(1);
  await expect(page.locator(".spotlight-person")).toHaveText("Sam AltmanUnpin");
  await page.getByRole("textbox").fill(event);
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".result-row-score strong")).toHaveText(String(scoreCrowd(saved).score));
  await expect(page.getByRole("textbox")).toHaveValue("");
  await expect(page.locator(".spotlight-person")).toHaveText("Sam AltmanUnpin");
  await expect(page.locator(".spotlight-person .emoji-current img")).toHaveAttribute("src", /sam-altman.*thinking/);
  for (let i = 0; i < people.length; i++) await expect(page.locator(`.person[data-person-id="${people[i].id}"] .emoji-current img`)).toHaveAttribute("src", new RegExp(choices[i % choices.length]));
  await page.getByRole("button", { name: "Group reactions", exact: true }).click();
  await expect(page.locator(".person")).toHaveCount(17);
  await page.locator(".result-row").getByRole("button", { name: "Share this reaction", exact: true }).click();
  await expect(page.locator(".share-dialog[open] .share-person img")).toHaveCount(6);
  await expect(page.locator(".share-dialog[open]")).toContainText("6 of 17 people");
  await expect(page.locator(".share-dialog[open] .crowd-label")).toHaveText("Crowd: Famous people");
  await page.keyboard.press("Escape");
  await page.reload();
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await expect(page.locator(".history-entry .portrait-frame")).toHaveCount(6);
  await page.getByRole("button", { name: `Reopen: ${event}`, exact: true }).click();
  await expect(picker).toHaveValue("famous-people");
  await expect(page.locator(".person")).toHaveCount(17);
  await expect(page.locator(".result-row-score strong")).toHaveText(String(scoreCrowd(saved).score));
  await expect(page.getByRole("textbox")).toHaveValue("");
  expect(calls).toBe(1);
  await page.locator(".crowd-grid").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `work/famous-${info.project.name}.png` });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("Restoring a four-person history entry preserves it, then a new run uses all 17", async ({ page }) => {
  const legacy = { ...saved, crowdVersion: 1, requestId: "legacy-four", reactions: saved.reactions.slice(0, 4), savedAt: "2026-09-20T12:00:00Z" };
  await page.addInitScript(entry => localStorage.setItem("100-reactions:history:v1", JSON.stringify({ version: 1, entries: [entry] })), legacy);
  await page.route("**/api/react", async route => {
    const input = route.request().postDataJSON();
    expect(input.crowdVersion).toBe(2);
    await route.fulfill({ json: { ...saved, requestId: input.requestId, event: input.event } });
  });
  await page.goto("/?crowd=famous-people");
  await page.getByRole("button", { name: "Meet Tom Cruise", exact: true }).click();
  await expect(page.locator(".person-nav")).toContainText("17 of 17");
  await page.getByRole("button", { name: "Close person" }).click();
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await page.getByRole("button", { name: `Reopen: ${event}`, exact: true }).click();
  await expect(page.locator(".person")).toHaveCount(4);
  await expect(page.getByRole("textbox")).toHaveValue("");
  await expect(page.locator(".result-row-score strong")).toHaveText("69");
  await page.getByRole("button", { name: "Meet Elmer Fudd", exact: true }).click();
  await expect(page.locator(".person-nav")).toContainText("4 of 4");
  await page.getByRole("button", { name: "Close person" }).click();
  await page.getByRole("textbox").fill("Everyone gets a free ice cream.");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".person")).toHaveCount(17);
  await expect(page.locator(".result-row-score strong")).toHaveText(String(scoreCrowd(saved).score));
});

for (const crowdVersion of [1, 2]) {
  const identity = { crowdId: "famous-people", crowdVersion };
  const people = crowdData(identity).people;
  const saved = { ...identity, requestId: `famous-browser-v${crowdVersion}`, event, reactions: people.map((p, i) => ({ personId: p.id, reactionId: choices[i % choices.length] })) };
  const score = scoreCrowd(saved).score;

  test(`Gallery and leaderboard v${crowdVersion} render the saved illustrated crowd and its correct size`, async ({ page }) => {
    const entry = { id: saved.requestId, publishedAt: "2026-09-20T12:00:00Z", result: saved, claps: 0, yourClaps: 0 };
    await page.route("**/api/gallery*", route => route.fulfill({ json: { entries: [entry] } }));
    await page.route("**/api/leaderboard*", route => route.fulfill({ json: { entries: [entry], offset: 0, total: 1, previous: null, next: null } }));
    await page.goto("/gallery");
    await expect(page.locator(".gallery-mosaic img")).toHaveCount(people.length);
    await expect(page.locator(".gallery-more")).toHaveCount(0);
    await page.goto(`/leaderboard?sort=impact&entry=${saved.requestId}`);
    await expect(page.locator(".person")).toHaveCount(people.length);
    await expect(page.locator(".entry-hero .crowd-label")).toHaveText("Crowd: Famous people");
    await page.getByRole("button", { name: "Meet Elmer Fudd", exact: true }).click();
    await expect(page.locator(".person-dialog[open] .detail-emoji img")).toHaveAttribute("src", /elmer-fudd.*shocked/);
  });

  test(`A public Famous people v${crowdVersion} share preserves portraits, metadata and its challenge crowd`, async ({ page, request }) => {
    const result = { ...saved, requestId: crypto.randomUUID(), event: `Rabbits host a friendly talent show. Test ${crypto.randomUUID()}.` };
    const response = await request.post("/api/shares", { headers: { Origin: "http://127.0.0.1:3100" }, data: { result } });
    expect(response.status()).toBe(200);
    const { url } = await response.json();
    const id = new URL(url).pathname.slice(3);
    try {
      const html = await request.get(url);
      expect(await html.text()).toContain(`Famous people. ${people.length} people.`);
      const image = await request.get(`${url}/image`);
      expect(image.status()).toBe(200);
      expect(image.headers()["content-type"]).toBe("image/png");
      await page.goto(url);
      await expect(page.locator(".shared-page .person")).toHaveCount(people.length);
      await expect(page.locator(".shared-page .emoji-current img")).toHaveCount(people.length);
      await page.getByRole("link", { name: `Reaction score ${score}. Try to beat it`, exact: true }).click();
      await expect(page.getByRole("combobox", { name: "Choose your crowd" })).toHaveValue("famous-people");
      await expect(page.locator(".challenge-target")).toContainText(`Try to beat ${score}`);
      await expect(page.locator(".person")).toHaveCount(17);
      await page.reload();
      await expect(page.getByRole("combobox", { name: "Choose your crowd" })).toHaveValue("famous-people");
    } finally { await unlink(`.local/shares/${id}.json`); }
  });

}
