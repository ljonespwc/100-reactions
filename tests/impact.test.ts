import assert from "node:assert/strict";
import test from "node:test";
import weights from "../src/data/impact-weights.json";
import { people, reactions, type CrowdResult } from "../src/lib/crowd";
import { scoreCrowd, reactionIntensity } from "../src/lib/impact";

const crowd = (ids: string[]): CrowdResult => ({ requestId: "saved-before-scoring", event: "A saved event", reactions: people.map((p, i) => ({ personId: p.id, reactionId: ids[i % ids.length] })) });

test("all 100 meanings have an explicit intensity; neutrality and opposite emotions use the agreed scale", () => {
  assert.deepEqual(Object.keys(weights.weights).sort(), reactions.map(r => r.id).sort());
  for (const r of reactions) assert.ok(Number.isInteger(reactionIntensity(r.id)) && reactionIntensity(r.id) >= 0 && reactionIntensity(r.id) <= 4);
  for (const id of ["neutral", "bored", "disengaged", "unsure", "withholding"]) assert.equal(reactionIntensity(id), 0);
  assert.equal(reactionIntensity("mildly_pleased"), reactionIntensity("mildly_disappointed"));
  assert.equal(reactionIntensity("excited"), reactionIntensity("furious"));
  assert.equal(reactionIntensity("fired_up"), 3); assert.equal(reactionIntensity("heartbroken"), 4); assert.equal(reactionIntensity("watching"), 1);
  assert.throws(() => reactionIntensity("not-a-reaction"));
});

test("score spans zero to 100, counts all people, and weights strong reactions without sentiment cancellation", () => {
  assert.equal(scoreCrowd(crowd(["neutral"])).score, 0);
  assert.equal(scoreCrowd(crowd(["mildly_pleased"])).score, 25);
  assert.equal(scoreCrowd(crowd(["happy"])).score, 50);
  assert.equal(scoreCrowd(crowd(["fired_up"])).score, 75);
  const intense = scoreCrowd(crowd(["excited", "furious"]));
  assert.equal(intense.score, 100); assert.equal(intense.strong, 100);
  const mixed = scoreCrowd(crowd(["neutral", "watching", "happy", "fired_up", "heartbroken"]));
  assert.equal(mixed.points, 200); assert.equal(mixed.score, 50); assert.equal(mixed.strong, 40); assert.equal(mixed.quiet, 20);
  assert.deepEqual(mixed.distribution, [20, 20, 20, 20, 20]);
  assert.equal(mixed.breakdown.reduce((sum, r) => sum + r.count, 0), 100);
  assert.equal(mixed.breakdown.reduce((sum, r) => sum + r.points, 0), mixed.points);
});

test("legacy results are scored without mutation; rounding and order are deterministic; incomplete crowds fail", () => {
  const old = crowd(["neutral"]); old.event = "x".repeat(1000); old.reactions[0].reactionId = "fired_up";
  const before = JSON.stringify(old);
  assert.equal(scoreCrowd(old).score, 1); assert.equal(scoreCrowd(old).points, 3);
  assert.equal(JSON.stringify(old), before);
  assert.deepEqual(scoreCrowd({ ...old, reactions: [...old.reactions].reverse() }), scoreCrowd(old));
  assert.throws(() => scoreCrowd({ ...old, reactions: old.reactions.slice(1) }));
  assert.throws(() => scoreCrowd({ ...old, reactions: Array(100).fill(old.reactions[0]) }));
});
