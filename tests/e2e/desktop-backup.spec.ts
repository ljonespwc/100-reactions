import { expect, test } from "@playwright/test";
import people from "../../src/data/people.json";
import { HISTORY_KEY } from "../../src/lib/history";

test("existing browser history and each new successful run are sent to the Desktop backup", async ({ page }) => {
  const saved = { requestId: "existing", event: "Previously saved event", savedAt: "2026-09-18T20:00:00Z",
    reactions: people.map((p) => ({ personId: p.id, reactionId: "happy" })) };
  await page.addInitScript(({ key, saved }) => {
    localStorage.setItem(key, JSON.stringify({ version: 1, entries: [saved] }));
  }, { key: HISTORY_KEY, saved });
  const backups: Array<{ entries: Array<{ requestId: string; event: string }> }> = [];
  await page.route("**/api/history-backup", async (route) => {
    backups.push(route.request().postDataJSON());
    await route.fulfill({ json: { saved: backups.at(-1)!.entries.length } });
  });
  let calls = 0;
  await page.route("**/api/react", async (route) => {
    calls++;
    await route.fulfill({ json: { ...route.request().postDataJSON(), reactions: saved.reactions } });
  });
  await page.goto("/");
  await expect.poll(() => backups.some((b) => b.entries.some((e) => e.requestId === "existing"))).toBe(true);
  await page.getByRole("textbox").fill("A new event");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect.poll(() => backups.some((b) => b.entries.length === 2)).toBe(true);
  expect(backups.at(-1)!.entries.map((e) => e.event)).toContain("Previously saved event");
  await page.getByRole("button", { name: "History", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Desktop backup updated");
  expect(calls).toBe(1);
});

test("backup failure does not discard a completed crowd or its browser history", async ({ page }) => {
  await page.route("**/api/history-backup", (route) => route.fulfill({ status: 500, json: { error: "Unavailable" } }));
  await page.route("**/api/react", (route) => route.fulfill({ json: { ...route.request().postDataJSON(),
    reactions: people.map((p) => ({ personId: p.id, reactionId: "happy" })),
  } }));
  await page.goto("/");
  await page.getByRole("textbox").fill("Still saved in the browser");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.locator(".crowd-section").getByRole("alert")).toContainText("Desktop backup couldn’t update");
  await expect(page.locator(".emoji-current").filter({ hasText: "😀" })).toHaveCount(100);
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).entries.length, HISTORY_KEY)).toBe(1);
});

// UI fixtures never consume or depend on the owner’s local allowance.
test.beforeEach(async ({ page }) => {
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 3, available: true, reason: null } } }));
});
