import assert from "node:assert/strict";
import test from "node:test";
import { people, reactions } from "../src/lib/crowd";
import { crowdSections, GROUPS, parsePins } from "../src/lib/views";

test("grouping covers every person exactly once in fixed group and roster order", () => {
  const result = { requestId: "test", event: "A test", reactions: people.map((p, i) => ({ personId: p.id, reactionId: reactions[i].id })) };
  const sections = crowdSections(result, "groups");
  assert.deepEqual(sections.map((s) => s.name), GROUPS);
  assert.equal(sections.flatMap((s) => s.entries).length, 100);
  assert.equal(new Set(sections.flatMap((s) => s.entries.map((e) => e.person.id))).size, 100);
  for (const section of sections) assert.deepEqual(section.entries.map((e) => e.person.id), section.entries.map((e) => e.person.id).sort());
  assert.deepEqual(crowdSections(result, "people")[0].entries.map((e) => e.person.id), people.map((p) => p.id));
});

test("stored pins retain order, reject unknown IDs and duplicates, and stop at five", () => {
  assert.deepEqual(parsePins(JSON.stringify({ version: 1, ids: ["p004", "bad", "p002", "p004", 17, "p005", "p001", "p006", "p007"] })), ["p004", "p002", "p005", "p001", "p006"]);
  assert.deepEqual(parsePins(null), []);
  assert.throws(() => parsePins('{"version":2,"ids":[]}'));
});
