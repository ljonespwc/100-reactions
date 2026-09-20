import { test, expect } from "@playwright/test";

test("blocked events retain the draft and allowance without showing a purchase prompt",async({page})=>{
 const allowance={limit:3,remaining:3,available:true,reason:null};
 await page.route("**/api/account",r=>r.fulfill({json:{enabled:false,user:null}}));
 await page.route("**/api/allowance",r=>r.fulfill({json:{allowance}}));
 await page.route("**/api/react",r=>r.fulfill({status:422,json:{code:"content_blocked",error:"Please reword this event. No run was used.",allowance}}));
 await page.goto("/");const input=page.getByRole("textbox",{name:"What happened?"});await input.fill("Moderation fixture");await page.getByRole("button",{name:"Show their reactions"}).click();
 await expect(page.getByRole("alert").filter({hasText:"No run was used"})).toContainText("No run was used");await expect(input).toHaveValue("Moderation fixture");await expect(page.getByRole("dialog")).not.toBeVisible();
 await expect(page.getByRole("button",{name:"Try this event again"})).toHaveCount(0);
 await expect(page.locator(".moderation-notice")).not.toContainText("Moderation fixture");
 await page.getByRole("button",{name:"Dismiss event notice"}).click();
 await expect(page.locator(".moderation-notice")).toHaveCount(0);
 await expect(input).toHaveValue("Moderation fixture");
});

test("owner review shows reports, sends explicit review actions, and refreshes the list",async({page})=>{
 await page.route("**/api/react",r=>r.abort());
 await page.route("**/api/account",r=>r.fulfill({json:{enabled:false,user:null}}));
 let reviewed=false,action:unknown;
 await page.route("**/api/admin/reports",r=>{
  if(r.request().method()==="POST"){action=r.request().postDataJSON();reviewed=true;return r.fulfill({json:{reviewed:true}});}
  return r.fulfill({json:{reports:reviewed?[]:[{id:"a".repeat(64),share_id:"b".repeat(32),event:"The town opens a reading garden.",reason:"other",detail:"Fixture report",created_at:"2026-09-19T00:00:00Z",reviewed_at:null,disabled:false}]}});
 });
 await page.goto("/admin/reports");await expect(page.getByRole("heading",{name:"The town opens a reading garden."})).toBeVisible();
 await page.getByRole("button",{name:"Disable public share"}).click();expect(action).toEqual({id:"a".repeat(64),action:"disable"});await expect(page.getByRole("status")).toContainText("No reports waiting");
});
