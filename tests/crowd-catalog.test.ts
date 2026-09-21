import assert from "node:assert/strict";
import test from "node:test";
import { crowdIdentity, resolveCrowd, DEFAULT_CROWD } from "../src/lib/crowd-catalog";
import { people, parseCrowdResult, parseSubmission } from "../src/lib/crowd";
import { parseHistory } from "../src/lib/history";
import { parseGallery } from "../src/lib/gallery";
import { parseShareResult } from "../src/lib/share-preview";
import { shareIdentity } from "../src/lib/share-store";

const old = { requestId: "legacy", event: "An older saved event", reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })) };
const identity = { crowdId: "everyday-people", crowdVersion: 1 };

test("legacy history, gallery and shares resolve to Everyday people without rewriting the source", () => {
  const before = structuredClone(old);
  const normalized = { ...old, ...identity };
  assert.deepEqual(parseCrowdResult(old, old.requestId, old.event), normalized);
  assert.deepEqual(parseShareResult(old), normalized);
  const savedAt = "2026-09-20T12:00:00Z";
  assert.deepEqual(parseHistory(JSON.stringify({ version: 1, entries: [{ ...old, savedAt }] }))[0], { ...normalized, savedAt });
  assert.deepEqual(parseGallery({ entries: [{ id: old.requestId, publishedAt: savedAt, result: old, claps: 0, yourClaps: 0 }] })[0].result, normalized);
  assert.equal(shareIdentity(old, "owner", "secret"), shareIdentity(normalized, "owner", "secret"));
  assert.deepEqual(old, before);
});

test("crowd identity is validated in submissions and shared snapshots", () => {
  assert.equal(DEFAULT_CROWD.id, "famous-people");
  assert.equal(DEFAULT_CROWD.version, 2);
  assert.deepEqual(crowdIdentity(), identity);
  assert.equal(resolveCrowd(identity).name, "Everyday people");
  assert.deepEqual(parseSubmission({ requestId: "new", event: "Hello", ...identity }), { requestId: "new", event: "Hello", ...identity });
  for (const invalid of [{ crowdId: "invented", crowdVersion: 1 }, { crowdId: "everyday-people", crowdVersion: 2 }, { crowdId: "everyday-people" }, { crowdVersion: 1 }]) {
    assert.throws(() => parseSubmission({ requestId: "new", event: "Hello", ...invalid }));
    assert.throws(() => parseShareResult({ ...old, ...invalid }));
  }
});
