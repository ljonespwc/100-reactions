import assert from "node:assert/strict";
import test from "node:test";
import { access, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { crowdData, parseCrowdResult, parseSubmission, reactionImage } from "../src/lib/crowd";
import { evaluateCrowd, parseAnswers } from "../src/lib/jev";
import { scoreCrowd } from "../src/lib/impact";
import { previewDetails, parseShareResult } from "../src/lib/share-preview";
import { parsePins, crowdSections } from "../src/lib/views";
import { parseHistory } from "../src/lib/history";
import { createGenerationHandlers } from "../src/lib/generation-api";
import { shareIdentity } from "../src/lib/share-store";
import { saveSharedCrowd, readSharedCrowd } from "../src/lib/share-store";
import { renderPublicPreview } from "../src/lib/public-preview";
import { curateGallery, readGallery } from "../src/lib/gallery-store";

const identity = { crowdId: "famous-people", crowdVersion: 1 };
const data = crowdData(identity);
const result = (reactionId: string) => ({ ...identity, requestId: "famous-test", event: "Rabbits are now in charge of every government.", reactions: data.people.map(p => ({ personId: p.id, reactionId })) });

test("Famous people has four complete 25-reaction image sets; reserved crowds remain disabled", async () => {
  assert.equal(data.people.length, 4);
  assert.equal(data.reactions.length, 25);
  for (const person of data.people) {
    assert.equal(Object.keys(person.images!).length, 25);
    for (const reaction of data.reactions) await access(join("public", reactionImage(person, reaction)));
  }
  assert.throws(() => parseSubmission({ ...identity, crowdId: "fictional-characters", requestId: "x", event: "Test" }));
  assert.throws(() => parseShareResult({ ...result("happy"), reactions: result("happy").reactions.slice(0, 3) }));
  assert.throws(() => parseShareResult({ ...result("happy"), crowdId: "everyday-people" }));
  assert.throws(() => parseShareResult(result("absurdly_amused")));
});

test("Four-person scores normalize to 100 and survive history, grouping and preview parsing", () => {
  assert.equal(scoreCrowd(result("neutral")).score, 0);
  assert.equal(scoreCrowd(result("happy")).score, 50);
  assert.equal(scoreCrowd(result("furious")).score, 100);
  const mixed = result("happy");
  mixed.reactions[0].reactionId = "neutral";
  assert.equal(scoreCrowd(mixed).score, 38);
  assert.equal(scoreCrowd(mixed).points, 6);
  assert.equal(previewDetails(mixed).totalPeople, 4);
  assert.equal(new Set(previewDetails(mixed).people.map(p => p.person.id)).size, 4);
  assert.equal(crowdSections(mixed, "groups")[0].entries.length, 3);
  assert.equal(crowdSections(null, "people", identity)[0].entries.length, 4);
  assert.deepEqual(parseHistory(JSON.stringify({ version: 1, entries: [{ ...mixed, savedAt: new Date().toISOString() }] }))[0].reactions, mixed.reactions);
  const rawPins = JSON.stringify({ version: 1, ids: [data.people[0].id, "p001"] });
  assert.deepEqual(parsePins(rawPins, identity), [data.people[0].id]);
  assert.deepEqual(parsePins(rawPins), ["p001"]);
  assert.equal(shareIdentity(mixed, "owner", "secret"), shareIdentity(parseShareResult(mixed), "owner", "secret"));
});

test("Jev receives four independent character profiles and exactly 25 options", async () => {
  let calls = 0;
  const output = await evaluateCrowd(result("happy").event, { crowd: identity, apiKey: "mock", fetcher: async (_, init) => {
    calls++;
    const body = JSON.parse(String(init?.body));
    assert.equal(Object.keys(body.questions).length, 4);
    for (const person of data.people) {
      assert.ok(body.questions[person.id].instructions.includes(person.profile));
      assert.deepEqual(Object.keys(body.questions[person.id].criteria), data.reactions.map(r => r.id));
    }
    return Response.json({ answers: Object.fromEntries(data.people.map(p => [p.id, { type: "choice", choice: "facepalm" }])) });
  } });
  assert.equal(calls, 1);
  assert.equal(parseCrowdResult({ ...result("happy"), reactions: output.reactions }, "famous-test", result("happy").event).reactions.length, 4);
  assert.throws(() => parseAnswers({ answers: Object.fromEntries(data.people.map(p => [p.id, { type: "choice", choice: "absurdly_amused" }])) }, data.people, data.reactions));
});

test("Generation passes crowd identity, replays once and rejects switching crowds on the same request ID", async () => {
  const directory = await mkdtemp(join(tmpdir(), "famous-runs-"));
  let calls = 0;
  const api = createGenerationHandlers({ path: join(directory, "runs.json"), environment: () => "development", localUnlimited: () => true, apiKey: () => "mock", moderate: async () => {}, evaluate: async (_, options) => {
    calls++; assert.deepEqual(options.crowd, { ...identity, requestId: "famous-test", event: result("happy").event });
    await options.onProviderStart?.();
    return { reactions: result("happy").reactions, inputTokens: 10, models: [] };
  } });
  const request = (crowdId = identity.crowdId) => new Request("http://localhost/api/react", { method: "POST", headers: { origin: "http://localhost", "content-type": "application/json" }, body: JSON.stringify({ ...identity, crowdId, requestId: "famous-test", event: result("happy").event }) });
  try {
    assert.equal((await api.POST(request())).status, 200);
    assert.equal((await api.POST(request())).status, 200);
    assert.equal(calls, 1);
    assert.equal((await api.POST(request("everyday-people"))).status, 409);
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test("Famous people persists in a mixed catalog and renders its exact illustrated social image", async () => {
  const directory = await mkdtemp(join(tmpdir(), "famous-share-"));
  const env = process.env as Record<string, string | undefined>;
  const oldEnvironment = env.NODE_ENV;
  env.NODE_ENV = "development";
  try {
    const famous = result("facepalm");
    const everyday = { requestId: "original", event: "An original event", reactions: crowdData().people.map(p => ({ personId: p.id, reactionId: "happy" })) };
    const path = join(directory, "gallery.json");
    await curateGallery({ add: everyday }, path);
    await curateGallery({ add: famous }, path);
    assert.equal((await readGallery("test", path))[1].result.reactions.length, 4);
    const png = await renderPublicPreview(famous);
    const bytes = Buffer.from(png, "base64");
    assert.equal(bytes.readUInt32BE(16), 1200);
    assert.equal(bytes.readUInt32BE(20), 630);
    const share = await saveSharedCrowd(famous, "test", png, directory);
    assert.deepEqual((await readSharedCrowd(share, directory))?.reactions, famous.reactions);
  } finally {
    if (oldEnvironment === undefined) delete env.NODE_ENV;
    else env.NODE_ENV = oldEnvironment;
    await rm(directory, { recursive: true, force: true });
  }
});
