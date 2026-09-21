import type { Page } from "@playwright/test";

export async function openNavigation(page: Page) {
  const toggle = page.getByRole("button", { name: "Open menu", exact: true });
  if (await toggle.isVisible()) await toggle.click();
}
