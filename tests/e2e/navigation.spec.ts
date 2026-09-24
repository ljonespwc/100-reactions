import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: true, user: null } }));
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 10, paidRemaining: 0, available: true } } }));
  await page.route("**/api/react", route => route.abort());
});

test("compact navigation closes accessibly and preserves the page layout and draft", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open menu", exact: true });
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const draft = page.getByRole("textbox", { name: "What happened?" });
  await draft.fill("Keep this unfinished idea");
  const before = await draft.boundingBox();
  await menu.click();
  await expect(nav).toBeVisible();
  await expect(nav.getByRole("link", { name: "Play", exact: true })).toHaveAttribute("aria-current", "page");
  expect(await draft.boundingBox()).toEqual(before);
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "Play", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(nav).toBeHidden();
  await menu.click();
  await draft.click();
  await expect(nav).toBeHidden();
  await menu.click();
  await nav.getByRole("link", { name: "About", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Finally, a practical use for AI." })).toBeVisible();
  await expect(nav).toBeHidden();
  await menu.click();
  await nav.getByRole("link", { name: "Play", exact: true }).click();
  await expect(draft).toHaveValue("Keep this unfinished idea");
  await menu.click();
  await nav.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Continue with email" })).toBeVisible();
  await expect(nav).toBeHidden();
  await page.getByRole("button", { name: "Close account", exact: true }).click();
  await expect(menu).toBeFocused();
});

test("menu fits narrow phones and resets when returning from desktop", async ({ page }) => {
  await page.goto("/about");
  const menu = page.getByRole("button", { name: "Open menu", exact: true });
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  for (const width of [320, 390, 760]) {
    await page.setViewportSize({ width, height: 844 });
    await menu.click();
    await expect(nav).toBeVisible();
    const box = (await nav.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.getByRole("button", { name: "Close menu", exact: true }).click();
  }
  await menu.click();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(menu).toBeHidden();
  await expect(nav).toBeVisible();
  await expect(page.locator(".navigation-toggle")).toHaveAttribute("aria-expanded", "false");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(nav).toBeHidden();
});
