import { crowdIdentity } from "../src/lib/crowd-catalog";
import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, rm, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { reactionIntensity } from "../src/lib/impact";
import { people, reactions } from "../src/lib/crowd";
import { parseShareResult, previewPeople, previewLines, challengeTitle, challengeShareText } from "../src/lib/share-preview";
import { readSharedCrowd, readSharedPreview, saveSharedCrowd, shareIdentity } from "../src/lib/share-store";

const result = { requestId: "share-test", event: "A saved event", reactions: people.map((p, i) => ({ personId: p.id, reactionId: reactions[i].id })) };
test("preview selects six saved, contrasting reactions deterministically without mutating history", () => {
  const before = structuredClone(result), featured = previewPeople(result);
  assert.equal(featured.length, 6); assert.equal(new Set(featured.map(f => f.person.id)).size, 6);
  assert.equal(new Set(featured.map(f => f.reaction.id)).size, 6);
  for (const f of featured) assert.equal(result.reactions.find(r => r.personId === f.person.id)?.reactionId, f.reaction.id);
  assert.equal(reactionIntensity(featured[0].reaction.id), 4);
  assert.equal(reactionIntensity(featured[1].reaction.id), 0);
  assert.equal(challengeTitle(100), "Can you match 100?");
  assert.match(challengeShareText(result), /Reaction score: \d+\/100/);
  assert.deepEqual(result, before); assert.deepEqual(previewPeople(result), featured);
  assert.equal(previewPeople({ ...result, reactions: people.map(p => ({personId:p.id,reactionId:"happy"})) }).length, 6);
});
test("share input strips reaction extras, rejects private metadata and preserves legacy events", () => {
  assert.throws(() => parseShareResult({ ...result, email: "private@example.com" }));
  assert.throws(() => parseShareResult({ ...result, reactions: result.reactions.slice(1) }));
  assert.throws(() => parseShareResult({ ...result, reactions: result.reactions.map(() => result.reactions[0]) }));
  assert.equal(parseShareResult({ ...result, event: "x".repeat(1000) }).event.length, 1000);
  assert.throws(() => parseShareResult({ ...result, event: "x".repeat(1001) }));
  assert.equal(previewLines("word ".repeat(200),49,2).length,2);
  assert.ok(previewLines("😀".repeat(200),49,2)[1].endsWith("…"));
});
test("shared snapshots are idempotent, owner-scoped and readable without private history", async t => {
  const previous = process.env.NODE_ENV; Object.assign(process.env,{NODE_ENV:"development"});
  const dir = await mkdtemp(join(tmpdir(),"reactions-share-"));
  t.after(async () => { if(previous === undefined) Reflect.deleteProperty(process.env,"NODE_ENV"); else Object.assign(process.env,{NODE_ENV:previous}); await rm(dir,{recursive:true,force:true}); });
  const ids = await Promise.all(Array.from({length:5},()=>saveSharedCrowd(result,"anonymous-a","saved-preview",dir)));
  assert.equal(new Set(ids).size,1); assert.equal((await readdir(dir)).length,1);
  const saved = await readSharedCrowd(ids[0],dir);
  assert.deepEqual(saved,{...result,...crowdIdentity(),requestId:ids[0]});
  await saveSharedCrowd(result,"anonymous-a","replacement",dir);
  assert.equal(await readSharedPreview(ids[0],dir),"saved-preview");
  assert.equal(await readSharedCrowd("../secret",dir),null);
  assert.equal(await readSharedCrowd("0".repeat(32),dir),null);
  assert.notEqual(shareIdentity(result,"a","secret"),shareIdentity(result,"b","secret"));
  assert.notEqual(shareIdentity(result,"a","secret"),shareIdentity({...result,event:"Different"},"a","secret"));
});
