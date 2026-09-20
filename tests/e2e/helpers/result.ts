import { expect, type Page } from "@playwright/test";

// Inspect the completed snapshot through the UI, independently of an edited draft.
export async function expectResultEvent(page: Page, event: string) {
  await page.getByRole("button", { name: "Share this reaction", exact: true }).click();
  await expect(page.locator(".share-dialog[open] .share-event")).toHaveText(event);
  await page.getByRole("button", { name: "Close sharing", exact: true }).click();
}
