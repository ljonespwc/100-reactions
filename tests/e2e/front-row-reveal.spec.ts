import { expect, test } from "@playwright/test";
import { crowdData } from "../../src/lib/crowd";
import { PINS_KEY } from "../../src/lib/views";

for (const crowdId of ["famous-people", "everyday-people"]) {
  for (const reduced of [false, true]) {
    test(`${crowdId} front row reveals independently, reduced motion ${reduced}`, async ({ page }) => {
      const identity = { crowdId, crowdVersion: crowdId === "famous-people" ? 2 : 1 };
      const { people, reactions } = crowdData(identity);
      const reaction = reactions.find(r => r.id !== "neutral")!;
      await page.setViewportSize({ width: 390, height: 650 });
      await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
      await page.addInitScript(({ key, ids }) => localStorage.setItem(key, JSON.stringify({ version: 1, ids })), {
        key: crowdId === "everyday-people" ? PINS_KEY : `${PINS_KEY}:${crowdId}:2`, ids: people.slice(0, 10).map(p => p.id),
      });
      await page.route("**/api/account", route => route.fulfill({ json: { enabled: false, user: null } }));
      await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 10, available: true, reason: null } } }));
      await page.route("**/api/leaderboard?runId=*", route => route.fulfill({ json: { eligible: true, state: "available", player: null } }));
      await page.route("**/api/react", route => route.fulfill({ json: {
        ...identity, requestId: route.request().postDataJSON().requestId, event: "Everyone gets a surprise party.",
        reactions: people.map(p => ({ personId: p.id, reactionId: reaction.id })),
      } }));
      await page.goto(`/?crowd=${crowdId}`);
      await expect(page.locator(".spotlight-person")).toHaveCount(10);
      await page.getByRole("textbox").fill("Everyone gets a surprise party.");
      await page.getByRole("button", { name: "Show their reactions" }).click();
      await expect(page.locator(".result-row")).toBeVisible();
      await page.locator(".spotlight-person").first().scrollIntoViewIfNeeded();
      await expect(page.locator(".spotlight-grid")).not.toHaveClass(/reveal-waiting/);
      await expect(page.locator(".crowd-grid")).toHaveClass(/reveal-waiting/);
      const current = page.locator(".spotlight-emoji .emoji-current");
      await expect(current).toHaveCount(10);
      await expect(current.first()).toHaveCSS("animation-name", reduced ? "none" : "ripple-in");
      if (!reduced) await expect(current.nth(1)).toHaveCSS("animation-delay", "0.09s");
      if (reduced && crowdId === "famous-people") await expect(page.locator(".spotlight-emoji .portrait-previous").first()).toHaveCSS("display", "none");
      const history = page.getByRole("button", { name: "Your history", exact: true });
      const accent = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim());
      await expect(history).toHaveCSS("background-color", await page.evaluate(color => { const el = document.createElement("span"); el.style.color = color; document.body.append(el); const value = getComputedStyle(el).color; el.remove(); return value; }, accent));
      await history.scrollIntoViewIfNeeded();
      await expect(page.locator(".crowd-grid")).not.toHaveClass(/reveal-waiting/);
      await page.getByRole("button", { name: "Group reactions", exact: true }).click();
      await expect(page.locator(".spotlight .revealed")).toHaveCount(0);
    });
  }
}
