import assert from "node:assert/strict";
import test from "node:test";
import { CROWD_COPY, crowdHeadlines, personBio } from "../src/lib/crowd-copy";
import { crowdData } from "../src/lib/crowd";
import bios from "../src/data/person-bios.json";

test("crowd copy has ten complete anonymous scenarios per crowd and valid person/reaction pairings", () => {
  const famous = crowdData({ crowdId: "famous-people", crowdVersion: 2 });
  for (const [id, copy] of Object.entries(CROWD_COPY)) {
    assert.equal(copy.ideas.length, 10);
    assert.equal(new Set(copy.ideas).size, 10);
    const data = id === "everyday-people" ? crowdData() : famous;
    for (const idea of copy.ideas) {
      assert.ok(idea.length > 50 && idea.length <= 500);
      assert.ok(idea.endsWith("."));
      assert.ok(famous.people.every(person => !idea.includes(person.role)));
    }
    for (const challenge of copy.challenges) {
      assert.ok(data.people.some(person => person.id === challenge.personId), challenge.personId);
      assert.ok(data.reactionById.has(challenge.reactionId), challenge.reactionId);
    }
  }
  assert.equal(Object.keys(bios).length, famous.people.length);
  for (const person of famous.people) assert.notEqual(personBio(person), person.profile);
});

test("headlines respect the exact roster, including archived four-person results", () => {
  for (const crowdVersion of [1, 2]) {
    const identity = { crowdId: "famous-people", crowdVersion };
    const { people } = crowdData(identity);
    const headlines = crowdHeadlines(identity);
    assert.equal(headlines.length, people.length * 2);
    assert.ok(headlines.every(headline => people.some(person => person.role === headline.subject)));
  }
  assert.equal(crowdHeadlines({}).length, 36);
  assert.ok(crowdHeadlines({}).some(h => h.subject === "a single parent" && h.verb === "applaud"));
});
