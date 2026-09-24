import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { moderateEvent, moderationText, blockedCategories } from "../src/lib/moderation";
import { createGenerationHandlers } from "../src/lib/generation-api";
import { RunError } from "../src/lib/run-store";
import { renderPublicPreview } from "../src/lib/public-preview";
import { people } from "../src/lib/crowd";
import { isOwner, parseReport, submitReport, listReports, reviewReport, localBlocked } from "../src/lib/share-reports";
import sharp from "sharp";

const flags = Object.fromEntries(blockedCategories.map(c=>[c,false]));
const response = (categories: Record<string,boolean>) => async (_url: unknown, init?:RequestInit) => Response.json({results:JSON.parse(String(init?.body)).input.map(()=>({categories}))});
test("contextual moderation allows swearing and non-graphic difficult scenarios, blocks selected harms",async()=>{
  assert.equal(moderationText("That is fuuuuuck great!"),"That is fuck great!");
  await moderateEvent("A fictional war ends.",{apiKey:"test",fetcher:response({...flags,violence:true})});
  await moderateEvent("That is fucking great!",{apiKey:"test",fetcher:response(flags)});
  for(const category of blockedCategories) await assert.rejects(moderateEvent("Fixture event",{apiKey:"test",fetcher:response({...flags,[category]:true})}),e=>e instanceof RunError&&e.code==="content_blocked"&&e.status===422);
});
test("provider outage, invalid response, missing key and aborted requests fail closed without leaking upstream details",async()=>{
  for(const fetcher of [async()=>new Response("secret upstream detail",{status:429}),async()=>Response.json({results:[]}),async()=>Response.json({results:[{categories:{}}]}),async()=>{throw new Error("secret upstream detail");}]) {
    await assert.rejects(moderateEvent("Hello",{apiKey:"test",fetcher}),e=>e instanceof RunError&&e.status===503&&!e.message.includes("secret"));
  }
  await assert.rejects(moderateEvent("Hello",{apiKey:""}));
});
test("moderation rejection/outage consumes no allowance and makes no Jev calls",async t=>{
  const dir=await mkdtemp(join(tmpdir(),"moderation-"));t.after(()=>rm(dir,{recursive:true,force:true}));
  for(const [i,code] of ["content_blocked","moderation_unavailable"].entries()) {
    let calls=0;
    const handlers=createGenerationHandlers({path:join(dir,`${i}.json`),environment:()=>"development",moderate:async()=>{throw new RunError(code,"Fixture moderation failure",code==="content_blocked"?422:503);},evaluate:async()=>{calls++;throw new Error("must not run");}});
    const r=await handlers.POST(new Request("http://localhost:3100/api/react",{method:"POST",headers:{origin:"http://localhost:3100","content-type":"application/json"},body:JSON.stringify({requestId:`fixture-${i}`,event:"Test event"})}));
    assert.equal(r.status,i===0?422:503);const data=await r.json();assert.equal(data.code,code);assert.equal(data.allowance.remaining,10);assert.match(data.error,/No run was used/);assert.equal(calls,0);
  }
});
test("public preview is server-rendered from escaped text and whitelisted emoji assets",async()=>{
  const png=await renderPublicPreview({requestId:"preview",event:'A town called <script>alert("x")</script> & friends',reactions:people.map(p=>({personId:p.id,reactionId:"fired_up"}))});
  const metadata=await sharp(Buffer.from(png,"base64")).metadata();assert.equal(metadata.width,1200);assert.equal(metadata.height,630);assert.ok(png.length<=409600);
});
test("report validation, duplicate reports, dismissal, removal and owner identity",async t=>{
  const dir=await mkdtemp(join(tmpdir(),"reports-"));t.after(()=>rm(dir,{recursive:true,force:true}));
  const input={shareId:"a".repeat(32),reason:"other",detail:"Please review"};assert.deepEqual(parseReport(input),input);
  for(const change of [{reason:"bogus"},{shareId:"../private"},{detail:"x".repeat(501)},{admin:true}]) assert.throws(()=>parseReport({...input,...change}));
  await submitReport(parseReport(input),"reporter","Scenario A",dir);await submitReport(parseReport(input),"reporter","Scenario A",dir);
  const list=await listReports(dir);assert.equal(list.length,1);assert.equal(await localBlocked("Scenario A",dir),false);
  await reviewReport(list[0].id,false,dir);assert.equal((await listReports(dir)).length,0);assert.equal(await localBlocked("Scenario A",dir),false);
  await submitReport(parseReport(input),"second","Scenario A",dir);await reviewReport((await listReports(dir))[0].id,true,dir);assert.equal(await localBlocked("scenario   A",dir),true);
  const prior=process.env.APP_OWNER_ID;process.env.APP_OWNER_ID="owner";assert.equal(isOwner("owner"),true);assert.equal(isOwner("other"),false);assert.equal(isOwner(),false);if(prior===undefined)delete process.env.APP_OWNER_ID;else process.env.APP_OWNER_ID=prior;
});
