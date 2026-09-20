import { expect, type Page } from "@playwright/test";

export async function checkPersonPreview(page: Page, isMobile: boolean) {
  const button = page.getByRole("button", { name: "Meet Mom", exact: true });
  const preview = page.locator('.person[data-person-id="p001"] .person-context').filter({ visible: true });
  for (const width of isMobile ? [390, 1024] : [1280]) {
    await page.setViewportSize({ width, height: 900 });
    if (isMobile) {
      // Focus may be restored by a modal or route transition on touch devices.
      await page.keyboard.press("Tab");
      await button.focus();
      await expect(preview).toHaveCount(0);
      await button.tap();
    } else {
      await button.hover();
      await expect(preview).toHaveCount(1);
      await button.click();
    }
    await expect(page.locator(".person-dialog:visible")).toBeVisible();
    await expect(preview).toHaveCount(0);
    const close = page.getByRole("button", { name: "Close person", exact: true });
    if (isMobile) await close.tap(); else await close.click();
    await expect(button).toBeFocused();
    if (isMobile) await expect(preview).toHaveCount(0);
  }
}
