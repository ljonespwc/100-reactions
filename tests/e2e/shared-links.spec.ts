import { test, expect } from "@playwright/test";
import { unlink } from "node:fs/promises";
import { scoreCrowd } from "../../src/lib/impact";
import people from "../../src/data/people.json";

test.use({ reducedMotion: "reduce" });

test("anonymous sharing publishes only on request and opens exact public results and bot metadata", async ({ page, request }, info) => {
  const saved = { requestId: `share-${crypto.randomUUID()}`, event: `Shared crowd ${crypto.randomUUID()} <script>literal text</script>`, savedAt: new Date().toISOString(), reactions: people.map((p,i)=>({personId:p.id,reactionId:["happy","fired_up","heartbroken"][i%3]})) };
  await page.route("**/api/react", route=>route.abort());
  await page.route("**/api/allowance",route=>route.fulfill({json:{allowance:{limit:3,remaining:0,available:false,reason:"free_limit"}}}));
  await page.addInitScript(saved=>localStorage.setItem("100-reactions:history:v1",JSON.stringify({version:1,entries:[saved]})),saved);
  let publications=0, generations=0;
  page.on("request",r=>{if(r.url().endsWith("/api/shares")) { publications++; expect(r.postDataJSON().result).toMatchObject({crowdId:"everyday-people",crowdVersion:1}); } if(r.url().endsWith("/api/react")) generations++;});
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: async (value: string) => { (window as unknown as { copiedLink: string }).copiedLink = value; } }, configurable: true }));
  await page.goto("/"); await page.getByRole("button",{name:"History",exact:true}).click();
  await page.getByRole("button",{name:`Reopen: ${saved.event}`,exact:true}).click();
  await page.getByRole("button",{name:"Share this reaction",exact:true}).click();
  await expect(page.locator(".share-event")).toHaveText(saved.event);
  await expect(page.locator(".share-dialog .crowd-label")).toHaveText("Crowd: Everyday People");
  await page.screenshot({path:`work/crowd-share-${info.project.name}.png`});
  expect(publications).toBe(0);
  await page.getByRole("button",{name:"Copy link",exact:true}).click();
  await expect(page.locator(".share-dialog [role=status]")).toContainText("copied");
  const url=await page.evaluate(() => (window as unknown as { copiedLink: string }).copiedLink), id=new URL(url).pathname.slice(3);
  await expect(page.getByRole("textbox",{name:"Share link",exact:true})).toHaveCount(0);
  try {
    await page.getByRole("button",{name:"Copy link",exact:true}).click(); expect(publications).toBe(1);
    const html=await request.get(url,{headers:{"User-Agent":"Slackbot-LinkExpanding 1.0"}});
    expect(html.status()).toBe(200); const text=await html.text();
    expect(text).toContain('property="og:image"'); expect(text).toContain('name="twitter:card" content="summary_large_image"'); expect(text).toContain('content="noindex, nofollow"');
    expect(text).toContain(`Can you beat ${scoreCrowd(saved).score}?`);
    expect(text).toContain("image?v=challenge-1");
    expect(text).not.toContain("SUPABASE_SERVICE_ROLE_KEY"); expect(text).not.toContain(saved.requestId);
    const image=await request.get(`${url}/image`); expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/png");
    const png=await image.body(); expect(png.readUInt32BE(16)).toBe(1200); expect(png.readUInt32BE(20)).toBe(630);
    const {writeFile}=await import("node:fs/promises"); await writeFile(`work/social-preview-${info.project.name}.png`,png);
    await page.goto(url); await expect(page.getByRole("heading",{name:saved.event,exact:true})).toBeVisible();
    await expect(page.locator(".shared-page .entry-hero .crowd-label")).toHaveText("Crowd: Everyday People");
    await expect(page.locator(".shared-page .person")).toHaveCount(100);
    await page.getByRole("button",{name:"Meet Mom",exact:true}).click(); await expect(page.locator(".person-dialog:visible")).toContainText("Mom");
    await page.getByRole("button",{name:"Close person"}).click();
    await page.getByRole("button",{name:"Group reactions",exact:true}).click();
    await expect(page.locator(".shared-page .person")).toHaveCount(100);
    await page.screenshot({path:`work/shared-page-${info.project.name}.png`});
    await page.getByRole("link", {name: `Reaction score ${scoreCrowd(saved).score}. Try to beat it`, exact: true}).click();
    await expect(page.locator(".challenge-target")).toContainText(`Try to beat ${scoreCrowd(saved).score}`);
    await page.reload();
    await expect(page.locator(".challenge-target")).toBeVisible();
    await expect(page.getByRole("textbox", {name: "What happened?", exact: true})).toHaveValue("");
    await page.getByRole("link", {name: "Clear challenge"}).click();
    await expect(page.locator(".challenge-target")).toHaveCount(0);
    expect(generations).toBe(0);
    const stranger = await request.get(url); expect(stranger.status()).toBe(200);
    expect((await request.get("/s/00000000000000000000000000000000")).status()).toBe(404);
  } finally { await unlink(`.local/shares/${id}.json`).catch(()=>{}); }
});

test("share endpoint rejects foreign origins and oversized or incomplete snapshots",async({request})=>{
  const full={requestId:"no-publish",event:"Input check",reactions:people.map(p=>({personId:p.id,reactionId:"happy"}))};
  expect((await request.post("/api/shares",{headers:{origin:"https://evil.example"},data:full})).status()).toBe(403);
  expect((await request.post("/api/shares",{headers:{origin:"http://127.0.0.1:3100"},data:{...full,reactions:[]}})).status()).toBe(400);
  expect((await request.post("/api/shares",{headers:{origin:"http://127.0.0.1:3100"},data:{result:full,previewPng:"x".repeat(500000)}})).status()).toBe(413);
  expect((await request.post("/api/shares",{headers:{origin:"http://127.0.0.1:3100"},data:{result:full,previewPng:"invalid"}})).status()).toBe(400);
});

test("report dialog sends a bounded reason and note, with keyboard close",async({page},info)=>{
  await page.route("**/api/react",r=>r.abort());
  const gallery=await page.request.get("/api/gallery");const data=await gallery.json();
  const result=data.entries?.[0]?.result;if(!result) throw new Error("Local curated fixture missing");
  const published=await page.request.post("/api/shares",{headers:{origin:"http://127.0.0.1:3100"},data:{result}});expect(published.status()).toBe(200);const {url}=await published.json();
  let report:unknown;
  await page.route("**/api/reports",r=>{report=r.request().postDataJSON();return r.fulfill({json:{received:true}});});
  await page.goto(url);await page.getByRole("button",{name:"Report this reaction",exact:true}).click();
  await page.screenshot({path:`work/report-dialog-${info.project.name}.png`});
  await page.getByLabel("Reason",{exact:true}).selectOption("personal");await page.getByLabel("Anything else?",{exact:false}).fill("Please review this fixture.");
  await page.getByRole("button",{name:"Send report",exact:true}).click();await expect(page.getByRole("status")).toContainText("sent for review");
  expect(report).toMatchObject({reason:"personal",detail:"Please review this fixture."});await page.keyboard.press("Escape");await expect(page.getByRole("dialog")).not.toBeVisible();
});
