import { test, expect } from "@playwright/test";
import { unlink } from "node:fs/promises";
import people from "../../src/data/people.json";
import sharp from "sharp";

test.use({ reducedMotion: "reduce" });

test("anonymous sharing publishes only on request and opens exact public results and bot metadata", async ({ page, request }, info) => {
  const saved = { requestId: `share-${crypto.randomUUID()}`, event: `Shared crowd ${crypto.randomUUID()} <script>literal text</script>`, savedAt: new Date().toISOString(), reactions: people.map((p,i)=>({personId:p.id,reactionId:["happy","fired_up","heartbroken"][i%3]})) };
  await page.route("**/api/react", route=>route.abort());
  await page.route("**/api/history-backup",route=>route.fulfill({json:{saved:0}}));
  await page.route("**/api/allowance",route=>route.fulfill({json:{allowance:{limit:3,remaining:0,available:false,reason:"free_limit"}}}));
  await page.addInitScript(saved=>localStorage.setItem("100-reactions:history:v1",JSON.stringify({version:1,entries:[saved]})),saved);
  let publications=0, generations=0;
  page.on("request",r=>{if(r.url().endsWith("/api/shares")) publications++; if(r.url().endsWith("/api/react")) generations++;});
  await page.goto("/"); await page.getByRole("button",{name:"History",exact:true}).click();
  await page.getByRole("button",{name:`Reopen: ${saved.event}`,exact:true}).click();
  await page.getByRole("button",{name:"Share this reaction",exact:true}).click();
  await expect(page.getByRole("link",{name:"Save preview image"})).toBeVisible();
  const preview = Buffer.from(await page.getByRole("link",{name:"Save preview image"}).evaluate(async anchor => Array.from(new Uint8Array(await (await fetch((anchor as HTMLAnchorElement).href)).arrayBuffer()))));
  expect(publications).toBe(0);
  await page.getByRole("button",{name:"Copy link",exact:true}).click();
  const input=page.getByRole("textbox",{name:"Share link",exact:true}); await expect(input).toBeVisible();
  const url=await input.inputValue(), id=new URL(url).pathname.slice(3);
  try {
    await page.getByRole("button",{name:"Copy link",exact:true}).click(); expect(publications).toBe(1);
    const html=await request.get(url,{headers:{"User-Agent":"Slackbot-LinkExpanding 1.0"}});
    expect(html.status()).toBe(200); const text=await html.text();
    expect(text).toContain('property="og:image"'); expect(text).toContain('name="twitter:card" content="summary_large_image"'); expect(text).toContain('content="noindex, nofollow"');
    expect(text).not.toContain("SUPABASE_SERVICE_ROLE_KEY"); expect(text).not.toContain(saved.requestId);
    const image=await request.get(`${url}/image`); expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/png");
    const png=await image.body(); expect(png.readUInt32BE(16)).toBe(1200); expect(png.readUInt32BE(20)).toBe(630);
    expect(await sharp(png).raw().toBuffer()).toEqual(await sharp(preview).raw().toBuffer());
    const {writeFile}=await import("node:fs/promises"); await writeFile(`work/social-preview-${info.project.name}.png`,png);
    await page.goto(url); await expect(page.getByRole("heading",{name:saved.event,exact:true})).toBeVisible();
    await expect(page.locator(".shared-page .person")).toHaveCount(100);
    await page.getByRole("button",{name:"Meet Mom",exact:true}).click(); await expect(page.locator(".person-dialog:visible")).toContainText("Mom");
    await page.getByRole("button",{name:"Close person"}).click();
    await page.getByRole("button",{name:"Group reactions",exact:true}).click();
    await expect(page.locator(".shared-page .person")).toHaveCount(100);
    await page.screenshot({path:`work/shared-page-${info.project.name}.png`});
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
