import { expect, test } from "@playwright/test";
import { CROWD_COPY, crowdHeadlines } from "../../src/lib/crowd-copy";

const famousHeadings = crowdHeadlines({ crowdId: "famous-people", crowdVersion: 2 }).map(h => `Make ${h.subject} ${h.verb}`);
const everydayHeadings = crowdHeadlines({}).map(h => `Make ${h.subject} ${h.verb}`);

test("explicit crowd choices survive refresh and shared links do not replace the preference", async ({ page }) => {
  await page.goto("/");
  const picker = page.getByRole("combobox", { name: "Choose your crowd" });
  await expect(picker).toHaveValue("famous-people");
  await picker.selectOption("everyday-people");
  await page.reload();
  await expect(picker).toHaveValue("everyday-people");
  await expect(page.locator(".person")).toHaveCount(100);
  expect(everydayHeadings).toContain(await page.locator("#page-title").innerText());
  await page.goto("/?crowd=famous-people&beat=72");
  await expect(picker).toHaveValue("famous-people");
  await page.goto("/");
  await expect(picker).toHaveValue("everyday-people");
  await page.goto("/?crowd=everyday-people");
  await picker.selectOption("famous-people");
  await page.reload();
  await expect(picker).toHaveValue("famous-people");
  await page.goto("/");
  await expect(picker).toHaveValue("famous-people");
});

for (const stored of ["fictional-characters", "deleted-crowd"]) {
  test(`unavailable preference ${stored} falls back to Famous people`, async ({ page }) => {
    await page.addInitScript(value => localStorage.setItem("100-reactions:preferred-crowd:v1", value), stored);
    await page.goto("/");
    await expect(page.getByRole("combobox", { name: "Choose your crowd" })).toHaveValue("famous-people");
    await expect(page.locator(".person")).toHaveCount(17);
  });
}

test("blocked browser storage still permits selecting a crowd", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error("Storage blocked"); };
    Storage.prototype.setItem = () => { throw new Error("Storage blocked"); };
  });
  await page.goto("/");
  const picker = page.getByRole("combobox", { name: "Choose your crowd" });
  await expect(picker).toHaveValue("famous-people");
  await picker.selectOption("everyday-people");
  await expect(page.locator(".person")).toHaveCount(100);
});

test.beforeEach(async ({ page }) => {
  await page.route("**/api/react", route => route.abort());
  await page.route("**/api/account", route => route.fulfill({ json: { enabled: false, user: null } }));
  await page.route("**/api/allowance", route => route.fulfill({ json: { allowance: { remaining: 3, limit: 10, available: true, reason: null } } }));
});

test("crowd-specific headings stay still, inspiration resets on switching and never starts a run", async ({ page }) => {
  let runs = 0;
  await page.route("**/api/react", route => { runs++; return route.abort(); });
  await page.goto("/");
  const heading = page.locator("#page-title");
  const picker = page.getByRole("combobox", { name: "Choose your crowd" });
  const draft = page.getByRole("textbox", { name: "What happened?" });
  await expect(picker).toBeEnabled();
  expect(famousHeadings).toContain(await heading.innerText());
  const initialHeading = await heading.innerText();
  await draft.fill("My unfinished idea");
  await page.getByRole("button", { name: "Need some inspiration?" }).click();
  await expect(page.locator(".idea-reel-prompt")).toHaveText(CROWD_COPY["famous-people"].ideas[0]);
  for (let i = 0; i < 10; i++) {
    await expect(page.locator(".idea-reel-prompt")).toHaveText(CROWD_COPY["famous-people"].ideas[i]);
    await page.getByRole("button", { name: "Next idea", exact: true }).click();
  }
  await expect(heading).toHaveText(initialHeading);
  await expect(draft).toHaveValue("My unfinished idea");
  await picker.selectOption("everyday-people");
  expect(everydayHeadings).toContain(await heading.innerText());
  await page.getByRole("button", { name: "Need some inspiration?" }).click();
  await expect(page.locator(".idea-reel-prompt")).toHaveText(CROWD_COPY["everyday-people"].ideas[0]);
  await page.getByRole("button", { name: "Add to text box", exact: true }).click();
  await expect(draft).toHaveValue(CROWD_COPY["everyday-people"].ideas[0]);
  await expect(page.getByRole("region", { name: "Scenario ideas" })).toBeHidden();
  expect(runs).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("illustrated hover and modal show only identity copy; Everyday people retain explanations", async ({ page, isMobile }) => {
  await page.route("**/api/react", route => route.abort());
  await page.goto("/");
  const trump = page.getByRole("button", { name: "Meet Donald Trump", exact: true });
  if (!isMobile) {
    await trump.hover();
    await expect(page.locator(".person-context:visible")).toHaveText("The 45th and 47th president of the United States.");
  }
  await trump.click();
  const modal = page.locator(".person-dialog[open]");
  await expect(modal.locator(".person-profile")).toHaveText("The 45th and 47th president of the United States.");
  await expect(modal.locator(".person-meaning, .person-reaction-count")).toHaveCount(0);
  await expect(modal.getByRole("button", { name: "Add to your front row" })).toBeVisible();
  await modal.getByRole("button", { name: "Next", exact: true }).click();
  await expect(modal.locator(".person-profile")).toHaveText("The 46th president of the United States.");
  await modal.getByRole("button", { name: "Close person" }).click();
  await page.getByRole("combobox", { name: "Choose your crowd" }).selectOption("everyday-people");
  await page.getByRole("button", { name: "Meet Mom", exact: true }).click();
  await expect(modal.locator(".person-meaning")).toHaveText("Awaiting an event");
  await expect(modal.locator(".person-profile")).not.toBeEmpty();
});
