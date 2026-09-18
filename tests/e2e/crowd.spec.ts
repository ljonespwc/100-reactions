import { expect, test } from "@playwright/test";
import people from "../../src/data/people.json";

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
  await page.goto("/");
  await expect(page.locator(".person")).toHaveCount(100);
  await expect(page.getByRole("article", { name: /Awaiting an event/ })).toHaveCount(100);
  await expect(page.getByRole("button", { name: "Show their reactions" })).toBeDisabled();
  await page.getByRole("button", { name: "A three-day weekend" }).click();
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
  await page.goto("/");
  await page.getByRole("textbox").fill("First event");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.getByRole("status")).toContainText("100 reactions ready");
  await page.getByRole("textbox").fill("Second event");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.getByRole("region", { name: "100 people. All ears." }).getByRole("alert")).toBeVisible();
  await expect(page.locator(".event-result")).toContainText("First event");
  await expect(page.locator(".person .emoji").filter({ hasText: "🥳" })).toHaveCount(100);
  await page.getByRole("textbox").fill("Third draft");
  await page.getByRole("button", { name: "Try this event again" }).click();
  await expect(page.locator(".event-result")).toContainText("Second event");
  expect(submitted).toEqual(["First event", "Second event", "Second event"]);
  await expect(page.getByRole("textbox")).toHaveValue("Third draft");
});

test("partial results stay hidden and overlong input cannot submit", async ({ page }) => {
  await page.route("**/api/react", (route) => route.fulfill({ json: { ...route.request().postDataJSON(), reactions: [{ personId: "p001", reactionId: "celebrating" }] } }));
  await page.goto("/");
  await page.getByRole("textbox").fill("x".repeat(1001));
  await expect(page.getByRole("button", { name: "Show their reactions" })).toBeDisabled();
  await page.getByRole("textbox").fill("An incomplete crowd");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expect(page.getByRole("region", { name: "100 people. All ears." }).getByRole("alert")).toContainText("incomplete response");
  await expect(page.getByRole("article", { name: /Awaiting an event/ })).toHaveCount(100);
});
