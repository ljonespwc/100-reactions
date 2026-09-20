import { crowdIdentity } from "../src/lib/crowd-catalog";
import assert from "node:assert/strict";
import test from "node:test";
import { people } from "../src/lib/crowd";
import { HISTORY_KEY, mergeHistory, parseHistory, persistHistory, type SavedCrowd } from "../src/lib/history";

function crowd(requestId: string, savedAt: string): SavedCrowd {
  return { requestId, savedAt, event: "The same event", reactions: people.map((p) => ({ personId: p.id, reactionId: "happy" })) };
}
const first = crowd("first", "2026-09-18T20:00:00.000Z");
const second = crowd("second", "2026-09-18T21:00:00.000Z");

test("history round-trips full crowds, keeps repeated events, and deduplicates run IDs", () => {
  const entries = mergeHistory([first], [second, first]);
  assert.deepEqual(entries, [second, first]);
  assert.deepEqual(parseHistory(JSON.stringify({ version: 1, entries })), entries.map(entry => ({ ...entry, ...crowdIdentity() })));
  assert.deepEqual(parseHistory(null), []);
});

test("history rejects corrupt, incomplete, unknown, and incompatible saved results", () => {
  const encode = (entry: unknown) => JSON.stringify({ version: 1, entries: [entry] });
  for (const raw of ["broken", JSON.stringify({ version: 2, entries: [] }), encode({ ...first, savedAt: "never" }),
    encode({ ...first, reactions: first.reactions.slice(1) }),
    encode({ ...first, reactions: first.reactions.map((r) => ({ ...r, reactionId: "invented" })) }),
    encode({ ...first, requestId: "" })]) {
    assert.throws(() => parseHistory(raw));
  }
});

test("saving merges existing runs and preserves stored data on corruption or quota failure", () => {
  let raw = JSON.stringify({ version: 1, entries: [first] });
  const storage = {
    getItem(key: string) { assert.equal(key, HISTORY_KEY); return raw; },
    setItem(key: string, value: string) { assert.equal(key, HISTORY_KEY); raw = value; },
  };
  assert.deepEqual(persistHistory(storage, [second]), [second, { ...first, ...crowdIdentity() }]);
  const saved = raw;
  assert.throws(() => persistHistory({ ...storage, setItem() { throw new Error("QuotaExceededError"); } }, [first]));
  assert.equal(raw, saved);
  raw = "corrupt original bytes";
  assert.throws(() => persistHistory(storage, [second]));
  assert.equal(raw, "corrupt original bytes");
});
