import { openNavigation } from "./helpers/navigation";
import { expectResultEvent } from "./helpers/result";
import { expect, test } from "@playwright/test";
import people from "../../src/data/people.json";

test("server-owned account results never enter anonymous browser history", async ({ page }) => {
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: true, user: null, checkout: false } }));
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 10, paidRemaining: 0, available: true, reason: null } } }));
  await page.route("**/api/react", route => {
    const input = route.request().postDataJSON();
    return route.fulfill({ json: { ...input, reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })), historyScope: "account" } });
  });
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("textbox", { name: "What happened?" }).fill("A private request finished during an identity transition");
  await page.getByRole("button", { name: "Show their reactions" }).click();
  await expectResultEvent(page, "A private request finished during an identity transition");
  expect(await page.evaluate(() => localStorage.getItem("100-reactions:history:v1"))).toBeNull();
});

test("generation waits for account identity to prevent saving signed-in results as anonymous history", async ({ page }) => {
  let release!: () => void;
  const ready = new Promise<void>(resolve => { release = resolve; });
  let requested = false;
  await page.route("**/api/account", async route => { requested = true; await ready; await route.fulfill({ json: { enabled: true, user: null, checkout: false } }); });
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 10, paidRemaining: 0, available: true, reason: null } } }));
  await page.route("**/api/react", route => route.abort());
  await page.goto("/?crowd=everyday-people");
  await expect.poll(() => requested).toBe(true);
  await page.getByRole("textbox", { name: "What happened?" }).fill("An event while identity is still loading");
  await expect(page.locator("form.composer button[type=submit]")).toBeDisabled();
  release();
  await expect(page.locator("form.composer button[type=submit]")).toBeEnabled();
});

test("email-code modal preserves the draft; explicit history import, private replay, and sign-out stay isolated", async ({ page }, info) => {
  let user: { id: string; email: string } | null = null; let sent = 0; let imported = 0; let jev = 0;
  const local = { requestId: "old-browser-crowd", savedAt: "2026-09-18T01:00:00Z", event: "My local crowd", reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })) };
  const privateCrowd = { ...local, requestId: "private-account-crowd", event: "My private account crowd" };
  await page.route("**/api/account", async route => {
    if (route.request().method() === "GET") return route.fulfill({ json: { enabled: true, user, checkout: false } });
    const data = route.request().postDataJSON();
    if (data.action === "send") { sent++; return route.fulfill({ json: { sent: true, destination: "l••••@example.com", cooldown: 60 } }); }
    if (data.action === "verify") {
      if (data.code !== "123456") return route.fulfill({ status: 400, json: { error: "That code is incorrect or expired." } });
      user = { id: "account-a", email: "lance@example.com" }; return route.fulfill({ json: { user } });
    }
    user = null; return route.fulfill({ json: { user } });
  });
  await page.route("**/api/history", route => {
    if (route.request().method() === "POST") { imported++; return route.fulfill({ json: { imported: 1 } }); }
    return route.fulfill({ json: { version: 1, entries: imported ? [privateCrowd, local] : [privateCrowd] } });
  });
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 0, paidRemaining: 0, limit: 10, available: false, reason: "free_limit" } } }));
  await page.route("**/api/react", route => { jev++; return route.abort(); });
  await page.addInitScript(entry => localStorage.setItem("100-reactions:history:v1", JSON.stringify({ version: 1, entries: [entry] })), local);
  await page.goto("/?crowd=everyday-people");
  await page.getByRole("textbox", { name: "What happened?" }).fill("Preserve this draft");
  await openNavigation(page);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Continue with email" })).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeFocused();
  await page.screenshot({ path: `work/account-email-${info.project.name}.png` });
  await page.getByLabel("Email address").fill("lance@example.com");
  await page.getByRole("button", { name: "Send code", exact: true }).click();
  await expect(page.getByRole("button", { name: /Resend in/ })).toBeDisabled();
  await page.getByLabel("Digit 1 of 6").fill("000000");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".account-dialog").getByRole("alert")).toContainText("incorrect or expired");
  await page.getByLabel("Digit 1 of 6").fill("123456");
  await expect(page.getByLabel("Digit 6 of 6")).toHaveValue("6");
  await page.screenshot({ path: `work/account-code-${info.project.name}.png` });
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".account-nav")).toHaveText("Account");
  await expect(page.getByRole("textbox", { name: "What happened?" })).toHaveValue("Preserve this draft");
  expect(sent).toBe(1); expect(imported).toBe(0);
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await expect(page.getByRole("button", { name: "Reopen: My private account crowd" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reopen: My local crowd" })).toHaveCount(0);
  await page.getByRole("button", { name: "Import this browser’s history" }).click();
  await expect(page.getByRole("button", { name: "Reopen: My local crowd" })).toBeVisible();
  expect(imported).toBe(1);
  await expect(page.locator(".history-dialog").getByRole("alert")).toHaveText("History imported.");
  await page.screenshot({ path: `work/history-import-${info.project.name}.png` });
  await page.getByRole("button", { name: "Reopen: My private account crowd" }).click();
  await expectResultEvent(page, privateCrowd.event);
  await expect(page.getByRole("button", { name: "Share this reaction" }).first()).toBeEnabled();
  await openNavigation(page);
  await page.getByRole("button", { name: "Account", exact: true }).click();
  await page.screenshot({ path: `work/account-signed-in-${info.project.name}.png` });
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.locator(".crowd-impact .share-trigger")).toHaveCount(0);
  await page.getByRole("button", { name: "Your history", exact: true }).click();
  await expect(page.getByRole("button", { name: "Reopen: My local crowd" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reopen: My private account crowd" })).toHaveCount(0);
  expect((await page.evaluate(() => localStorage.getItem("100-reactions:history:v1")))!).not.toContain(privateCrowd.event);
  expect(jev).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
