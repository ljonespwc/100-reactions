import assert from "node:assert/strict";
import test from "node:test";
import { people, reactions } from "../src/lib/crowd";
import { crowdSections, GROUPS, parsePins } from "../src/lib/views";

test("grouping covers every person exactly once, preserving group order for ties and roster order", () => {
  const result = { requestId: "test", event: "A test", reactions: people.map((p, i) => ({ personId: p.id, reactionId: reactions[i].id })) };
  const sections = crowdSections(result, "groups");
  assert.deepEqual(new Set(sections.map((s) => s.name)), new Set(GROUPS));
  for (let i = 1; i < sections.length; i++) {
    assert.ok(sections[i - 1].entries.length >= sections[i].entries.length);
    if (sections[i - 1].entries.length === sections[i].entries.length) assert.ok(GROUPS.indexOf(sections[i - 1].name) < GROUPS.indexOf(sections[i].name));
  }
  assert.equal(sections.flatMap((s) => s.entries).length, 100);
  assert.equal(new Set(sections.flatMap((s) => s.entries.map((e) => e.person.id))).size, 100);
  for (const section of sections) assert.deepEqual(section.entries.map((e) => e.person.id), section.entries.map((e) => e.person.id).sort());
  assert.deepEqual(crowdSections(result, "people")[0].entries.map((e) => e.person.id), people.map((p) => p.id));
});

test("stored pins retain order, reject unknown IDs and duplicates, and stop at ten", () => {
  assert.deepEqual(parsePins(JSON.stringify({ version: 1, ids: ["p004", "bad", "p002", "p004", 17, "p005", "p001", "p006", "p007", "p008", "p009", "p010", "p011", "p012"] })), ["p004", "p002", "p005", "p001", "p006", "p007", "p008", "p009", "p010", "p011"]);
  assert.deepEqual(parsePins(null), []);
  assert.throws(() => parsePins('{"version":2,"ids":[]}'));
});


test("reaction groups sort largest first and omit empty categories", () => {
  const result = { requestId: "rank-groups", event: "A test", reactions: people.map((p, i) => ({ personId: p.id, reactionId: i < 60 ? "neutral" : i < 80 ? "happy" : "heartbroken" })) };
  const sections = crowdSections(result, "groups");
  assert.deepEqual(sections.map(s => s.entries.length), [60, 20, 20]);
  assert.deepEqual(sections.map(s => s.name), ["Neutral & disengaged", "Joy & excitement", "Sadness & hurt"]);
  assert.equal(sections.flatMap(s => s.entries).length, 100);
});
