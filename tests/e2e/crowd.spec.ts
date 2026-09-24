import { expectResultEvent } from "./helpers/result";
import { expect, test } from "@playwright/test";
import people from "../../src/data/people.json";

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`ripple retains previous faces and respects ${reducedMotion}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion });
    let releaseResponse!: () => void;
    const responseGate = new Promise<void>((resolve) => { releaseResponse = resolve; });
    let calls = 0;
    await page.route("**/api/react", async (route) => {
      calls++;
      if (calls === 2) await responseGate;
      await route.fulfill({ json: {
        ...route.request().postDataJSON(),
        reactions: people.map((p) => ({ personId: p.id, reactionId: calls === 1 ? "celebrating" : "worried" })),
      } });
    });
    await page.goto("/?crowd=everyday-people");
    await page.getByRole("textbox").fill("First event");
    await page.getByRole("button", { name: "Show their reactions" }).click();
    await expect(page.locator(".emoji-current").filter({ hasText: "🥳" })).toHaveCount(100);
    await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
    await page.getByRole("textbox").fill("Second event");
    await page.getByRole("button", { name: "Show their reactions" }).click();
    await expect(page.getByRole("status")).toContainText("reacting…");
    await expect(page.locator(".emoji-current").filter({ hasText: "🥳" })).toHaveCount(100);
    releaseResponse();
    await expect(page.locator('.emoji[data-previous="🥳"]')).toHaveCount(100);
    await expect(page.locator(".emoji-current").filter({ hasText: "😟" })).toHaveCount(100);

    const motion = await page.evaluate(() => {
      const animations = document.querySelector(".crowd-grid")!.getAnimations({ subtree: true });
      animations.forEach((animation) => { animation.pause(); animation.currentTime = 300; });
      return {
        count: animations.length,
        ends: animations.map((animation) => Number(animation.effect!.getComputedTiming().endTime)),
        delays: Array.from(document.querySelectorAll(".emoji-current"), (node) => parseFloat(getComputedStyle(node).animationDelay)),
        oldDisplay: getComputedStyle(document.querySelector(".revealed")!, "::before").display,
        firstOpacity: getComputedStyle(document.querySelector(".emoji-current")!).opacity,
        lastOpacity: getComputedStyle(document.querySelectorAll(".emoji-current")[99]).opacity,
      };
    });
    if (reducedMotion === "reduce") {
      expect(motion.count).toBe(0);
      expect(motion.oldDisplay).toBe("none");
      expect(motion.firstOpacity).toBe("1");
      expect(motion.lastOpacity).toBe("1");
    } else {
      expect(motion.count).toBe(200);
      expect(Math.max(...motion.ends)).toBeGreaterThan(2000);
      expect(Math.round(Math.max(...motion.ends))).toBeLessThanOrEqual(2400);
      expect(motion.delays[0]).toBe(0);
      expect(motion.delays[1]).toBeGreaterThan(motion.delays[0]);
      expect(motion.delays[99]).toBeGreaterThan(motion.delays[1]);
      expect(Number(motion.firstOpacity)).toBeGreaterThan(0);
      expect(motion.lastOpacity).toBe("0");
    }
    await page.screenshot({ path: `work/ripple-${testInfo.project.name}-${reducedMotion}.png`, fullPage: true });
    await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
    await expect(page.locator(".emoji-current").first()).toHaveCSS("transform",
      reducedMotion === "reduce" ? "none" : "matrix(1, 0, 0, 1, 0, 0)");
    expect(calls).toBe(2);
  });
}

test.beforeEach(async ({ page }) => {
  // No automated browser test is allowed to spend real API credits.
  await page.route("**/api/react", (route) => route.fulfill({ status: 503, json: { error: "Test response not configured." } }));
});

test("100 neutral people, explicit submission, and one complete reveal", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  let calls = 0;
  await page.route("**/api/react", async (route) => {
    calls++;
    const body = route.request().postDataJSON();
    await route.fulfill({ json: { ...body, reactions: people.map((p, i) => ({ personId: p.id, reactionId: i === 0 ? "neutral" : "celebrating" })) } });
  });
  await page.goto("/?crowd=everyday-people");
  await expect(page.locator(".person")).toHaveCount(100);
  await expect(page.getByRole("article", { name: /Awaiting an event/ })).toHaveCount(100);
  await expect(page.getByRole("button", { name: "Show their reactions" })).toBeDisabled();
  await page.getByRole("button", { name: "Need some inspiration?" }).click();
  await page.getByRole("button", { name: "Add to text box" }).click();
  expect(calls).toBe(0);
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.getByRole("status")).toContainText("100 reactions ready");
  await expect(page.locator(".person .emoji").filter({ hasText: "🥳" })).toHaveCount(99);
  await expect(page.getByRole("article", { name: "Mom: Feels neutral; no strong reaction", exact: true })).toBeVisible();
  expect(calls).toBe(1);
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("failed event keeps previous crowd and retries the failed text rather than an edited draft", async ({ page }) => {
  let calls = 0;
  const submitted: string[] = [];
  await page.route("**/api/react", async (route) => {
    const body = route.request().postDataJSON();
    submitted.push(body.event); calls++;
    if (calls === 2) { await route.fulfill({ status: 502, json: { error: "Please try again." } }); return; }
    await route.fulfill({ json: { ...body, reactions: people.map((p) => ({ personId: p.id, reactionId: "celebrating" })) } });
  });
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("textbox").fill("First event");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.getByRole("status")).toContainText("100 reactions ready");
  await page.getByRole("textbox").fill("Second event");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.getByRole("region", { name: "100 people" }).getByRole("alert")).toBeVisible();
  await expectResultEvent(page, "First event");
  await expect(page.locator(".person .emoji").filter({ hasText: "🥳" })).toHaveCount(100);
  await page.getByRole("textbox").fill("Third draft");
  await page.getByRole("button", { name: "Try this event again" }).click();
  await expectResultEvent(page, "Second event");
  expect(submitted).toEqual(["First event", "Second event", "Second event"]);
  await expect(page.getByRole("textbox")).toHaveValue("Third draft");
});

test("partial results stay hidden and overlong input cannot submit", async ({ page }) => {
  await page.route("**/api/react", (route) => route.fulfill({ json: { ...route.request().postDataJSON(), reactions: [{ personId: "p001", reactionId: "celebrating" }] } }));
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("textbox").fill("x".repeat(1001));
  await expect(page.getByRole("button", { name: "Show their reactions" })).toBeDisabled();
  await page.getByRole("textbox").fill("An incomplete crowd");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.getByRole("region", { name: "100 people" }).getByRole("alert")).toContainText("incomplete response");
  await expect(page.getByRole("article", { name: /Awaiting an event/ })).toHaveCount(100);
});

// UI fixtures never consume or depend on the owner’s local allowance.
test.beforeEach(async ({ page }) => {
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 10, available: true, reason: null } } }));
});
