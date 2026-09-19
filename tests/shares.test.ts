import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, rm, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { people, reactions } from "../src/lib/crowd";
import { parseShareResult, previewPeople, previewLines } from "../src/lib/share-preview";
import { readSharedCrowd, readSharedPreview, saveSharedCrowd, shareIdentity } from "../src/lib/share-store";
import { normalizePreviewPng } from "../src/lib/share-png";
import sharp from "sharp";

const result = { requestId: "share-test", event: "A saved event", reactions: people.map((p, i) => ({ personId: p.id, reactionId: reactions[i].id })) };
test("preview selects ten real, diverse reactions deterministically without mutating history", () => {
  const before = structuredClone(result), featured = previewPeople(result);
  assert.equal(featured.length, 10); assert.equal(new Set(featured.map(f => f.person.id)).size, 10);
  assert.equal(new Set(featured.map(f => f.reaction.id)).size, 10);
  for (const f of featured) assert.equal(result.reactions.find(r => r.personId === f.person.id)?.reactionId, f.reaction.id);
  assert.deepEqual(result, before); assert.deepEqual(previewPeople(result), featured);
  assert.equal(previewPeople({ ...result, reactions: people.map(p => ({personId:p.id,reactionId:"happy"})) }).length, 10);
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
  assert.deepEqual(saved,{...result,requestId:ids[0]});
  await saveSharedCrowd(result,"anonymous-a","replacement",dir);
  assert.equal(await readSharedPreview(ids[0],dir),"saved-preview");
  assert.equal(await readSharedCrowd("../secret",dir),null);
  assert.equal(await readSharedCrowd("0".repeat(32),dir),null);
  assert.notEqual(shareIdentity(result,"a","secret"),shareIdentity(result,"b","secret"));
  assert.notEqual(shareIdentity(result,"a","secret"),shareIdentity({...result,event:"Different"},"a","secret"));
});

test("public previews reject malformed, oversized, wrong-size and non-PNG images", async () => {
  const png = await sharp({create:{width:1200,height:630,channels:4,background:"#fff"}}).png().toBuffer();
  const normalized = await normalizePreviewPng(png.toString("base64"));
  assert.equal((await sharp(Buffer.from(normalized,"base64")).metadata()).width,1200);
  await assert.rejects(normalizePreviewPng("invalid"));
  await assert.rejects(normalizePreviewPng("a".repeat(409601)));
  await assert.rejects(normalizePreviewPng((await sharp(png).resize(12,6).png().toBuffer()).toString("base64")));
  await assert.rejects(normalizePreviewPng((await sharp(png).jpeg().toBuffer()).toString("base64")));
});
