import { crowdIdentity } from "../src/lib/crowd-catalog";
import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { people } from "../src/lib/crowd";
import { parseGallery, rankGallery } from "../src/lib/gallery";
import { curateGallery, giveClap, readGallery } from "../src/lib/gallery-store";
import { GET, POST } from "../src/app/api/gallery/route";

const crowd = (id: string) => ({ requestId: id, event: "A saved event " + id, reactions: people.map((p) => ({ personId: p.id, reactionId: "happy" })) });

test("claps persist, deduplicate retries, cap concurrent last votes and stay separate by entry and identity", async () => {
  const directory = await mkdtemp(join(tmpdir(), "reactions-gallery-"));
  const path = join(directory, "gallery.json");
  try {
    await curateGallery({ add: crowd("first") }, path);
    await curateGallery({ add: crowd("second") }, path);
    for (let i = 0; i < 48; i++) await giveClap("first", "action-" + i, "ip-a", path);
    const race = await Promise.all(Array.from({ length: 6 }, (_, i) => giveClap("first", "race-" + i, "ip-a", path)));
    assert.equal(race.filter((r) => r?.accepted).length, 2);
    const duplicate = await giveClap("first", "action-0", "ip-a", path);
    assert.equal(duplicate?.claps, 50); assert.equal(duplicate?.accepted, true);
    assert.equal((await giveClap("first", "excess", "ip-a", path))?.accepted, false);
    assert.equal((await giveClap("first", "another-voter", "ip-b", path))?.claps, 51);
    assert.equal((await giveClap("second", "other-entry", "ip-a", path))?.claps, 1);
    const reloaded = await readGallery("ip-a", path);
    assert.deepEqual(reloaded.map((e) => [e.claps, e.yourClaps]), [[51, 50], [1, 1]]);
    assert.deepEqual(reloaded[0].result, { ...crowd("first"), ...crowdIdentity() });
    assert.equal(JSON.stringify(reloaded).includes("secret"), false);
    assert.equal(JSON.stringify(reloaded).includes("votes"), false);
    assert.equal((await readFile(path, "utf8")).includes("ip-a"), false);
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test("curation keeps editorial order, hiding/republication keeps votes, and corrupt data is never overwritten", async () => {
  const directory = await mkdtemp(join(tmpdir(), "reactions-gallery-")); const path = join(directory, "gallery.json");
  try {
    assert.deepEqual(await readGallery("visitor", path), []);
    await curateGallery({ add: crowd("a") }, path); await curateGallery({ add: crowd("b") }, path);
    await giveClap("b", "clap", "visitor", path);
    assert.deepEqual((await readGallery("visitor", path)).map((e) => e.id), ["a", "b"]);
    assert.deepEqual(rankGallery(await readGallery("visitor", path), "claps").map((e) => e.id), ["b", "a"]);
    await curateGallery({ hide: "b" }, path);
    assert.equal(await giveClap("b", "hidden", "visitor", path), null);
    assert.deepEqual((await readGallery("visitor", path)).map((e) => e.id), ["a"]);
    await curateGallery({ add: crowd("b"), order: ["b", "a"] }, path);
    assert.equal((await readGallery("visitor", path))[0].yourClaps, 1);
    await assert.rejects(curateGallery({ add: { ...crowd("b"), event: "Replaced event" } }, path));
    await assert.rejects(curateGallery({ order: ["a", "a"] }, path));
    await writeFile(path, "unreadable original");
    await assert.rejects(giveClap("a", "new", "visitor", path));
    assert.equal(await readFile(path, "utf8"), "unreadable original");
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test("ranking has deterministic ties without an entry cutoff; malformed counters/results are rejected", () => {
  const entries = Array.from({ length: 24 }, (_, i) => ({ id: "entry-" + String(i).padStart(2, "0"), result: crowd("entry-" + String(i).padStart(2, "0")), publishedAt: "2026-09-18T00:00:00Z", claps: 0, yourClaps: 0 }));
  assert.deepEqual(rankGallery([...entries].reverse(), "claps").map((e) => e.id), entries.map((e) => e.id));
  assert.deepEqual(rankGallery([...entries].reverse(), "impact").map((e) => e.id), entries.map((e) => e.id));
  assert.throws(() => parseGallery({ entries: [{ ...entries[0], yourClaps: 51 }] }));
  assert.throws(() => parseGallery({ entries: [{ ...entries[0], result: { ...entries[0].result, reactions: [] } }] }));
});

test("claps and displayed impact rank independently without changing editorial order or saved results", () => {
  const entries = ["quiet", "popular", "intense"].map((id, i) => ({
    id, publishedAt: `2026-09-18T0${i}:00:00Z`, claps: i === 1 ? 100 : 0, yourClaps: 0,
    result: { ...crowd(id), reactions: people.map((p) => ({ personId: p.id, reactionId: ["neutral", "happy", "heartbroken"][i] })) },
  }));
  const original = structuredClone(entries);
  assert.deepEqual(rankGallery(entries, "claps").map((e) => e.id), ["popular", "quiet", "intense"]);
  assert.deepEqual(rankGallery(entries, "impact").map((e) => e.id), ["intense", "popular", "quiet"]);
  assert.deepEqual(rankGallery(entries).map((e) => e.id), ["intense", "popular", "quiet"]);
  // A single mild reaction rounds to the same displayed score as a quiet crowd.
  entries[2].result.reactions = people.map((p, i) => ({ personId: p.id, reactionId: i === 0 ? "watching" : "neutral" }));
  entries[2].claps = 200;
  assert.deepEqual(rankGallery(entries, "impact").map((e) => e.id), ["popular", "quiet", "intense"]);
  entries[2] = original[2];
  assert.deepEqual(entries, original);
});

test("gallery endpoint rejects deployed, foreign-origin, invalid and oversized writes before storage access", async () => {
  const prior = process.env.NODE_ENV;
  const request = (origin: string, body: string, host = "127.0.0.1:3100") => new Request("http://localhost:3100/api/gallery", { method: "POST", headers: { origin, host, "Content-Type": "application/json" }, body });
  try {
    Object.assign(process.env, { NODE_ENV: "production" });
    assert.equal((await GET(new Request("http://localhost:3100/api/gallery"))).status, 404);
    assert.equal((await POST(request("http://127.0.0.1:3100", "{}"))).status, 404);
    Object.assign(process.env, { NODE_ENV: "development" });
    assert.equal((await POST(request("https://other.example", "{}"))).status, 403);
    assert.equal((await POST(request("http://other.example", "{}", "other.example"))).status, 403);
    assert.equal((await POST(request("http://127.0.0.1:3100", '{"entryId":"a","actionId":"b","total":999}'))).status, 400);
    assert.equal((await POST(request("http://127.0.0.1:3100", "x".repeat(1025)))).status, 400);
  } finally { if (prior === undefined) Reflect.deleteProperty(process.env, "NODE_ENV"); else Object.assign(process.env, { NODE_ENV: prior }); }
});
