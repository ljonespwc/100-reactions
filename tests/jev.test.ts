import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { people, reactions, parseSubmission, parseCrowdResult } from "../src/lib/crowd";
import { buildJevRequest, parseAnswers, evaluateCrowd, JevError, retryDelay } from "../src/lib/jev";
import { createGenerationHandlers } from "../src/lib/generation-api";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const example = "Starting tomorrow, everyone gets a three-day weekend.";
const responseFor = (body: string) => {
  const request = JSON.parse(body);
  return Response.json({ model: "jev-1.13.0", usage: { input_tokens: 200 },
    answers: Object.fromEntries(Object.keys(request.questions).map((id) => [id, { type: "choice", choice: "celebrating" }])) });
};

test("canonical cast and palette contain exactly the spec's 100 entries", () => {
  const spec = readFileSync(new URL("../docs/SPEC.md", import.meta.url), "utf8");
  assert.equal(people.length, 100);
  assert.equal(reactions.length, 100);
  assert.equal(new Set(people.map((p) => p.id)).size, 100);
  assert.equal(new Set(reactions.map((r) => r.emoji)).size, 100);
  for (const p of people) assert.ok(spec.includes(`| ${p.id} | ${p.role} | ${p.profile} |`));
  for (const r of reactions) assert.ok(spec.includes(`| ${r.id} | ${r.emoji} | ${r.meaning} | ${r.group} |`));
});

test("payload supplies each biography and the complete defined palette", () => {
  const payload = buildJevRequest(example, people.slice(0, 20), false);
  assert.deepEqual(payload.state, { event: example });
  assert.equal(Object.keys(payload.questions).length, 20);
  for (const person of people.slice(0, 20)) {
    const q = payload.questions[person.id];
    assert.ok(q.instructions.includes(person.role));
    assert.ok(q.instructions.includes(person.profile));
    assert.ok(q.instructions.includes("Accept the facts stated in state.event as true"));
    assert.ok(q.instructions.includes("preserve that uncertainty"));
    assert.ok(q.instructions.includes("not their analysis of what it might mean later"));
    assert.ok(q.instructions.includes("Do not force strong emotions or variety across the crowd"));
    assert.deepEqual(q.criteria, Object.fromEntries(reactions.map((r) => [r.id, r.meaning])));
    assert.ok(!q.instructions.includes("state.reaction_definitions"));
  }
});

test("optional shared glossary preserves all meanings and individual profiles", () => {
  const payload = buildJevRequest(example, people.slice(0, 20), true);
  assert.deepEqual(payload.state, {
    event: example,
    reaction_definitions: Object.fromEntries(reactions.map((r) => [r.id, r.meaning])),
  });
  assert.equal(Object.keys(payload.questions).length, 20);
  for (const person of people.slice(0, 20)) {
    const q = payload.questions[person.id];
    assert.ok(q.instructions.includes(person.role));
    assert.ok(q.instructions.includes(person.profile));
    assert.equal(Object.keys(q.criteria).length, 100);
    assert.deepEqual(q.criteria, Object.fromEntries(reactions.map((r) => [r.id, null])));
    assert.ok(q.instructions.includes("Use the matching meaning in state.reaction_definitions for each option."));
  }
});

test("input validation counts Unicode code points and trims the event", () => {
  assert.equal(parseSubmission({ requestId: "test-1", event: "  hello  " }).event, "hello");
  assert.equal(parseSubmission({ requestId: "test-1", event: "😀".repeat(500) }).event.length, 1000);
  for (const event of ["", "  ", "😀".repeat(501), null, 12]) {
    assert.throws(() => parseSubmission({ requestId: "test-1", event }));
  }
});

test("invalid or missing provider answers cannot become neutral placeholders", () => {
  assert.throws(() => parseAnswers({ answers: {} }, people.slice(0, 1)), JevError);
  assert.throws(() => parseAnswers({ answers: { p001: { type: "choice", choice: "invented" } } }, people.slice(0, 1)), JevError);
  assert.throws(() => parseAnswers({ answers: { p999: { type: "choice", choice: "neutral" } } }, people.slice(0, 1)), JevError);
});

test("five batches run with bounded concurrency and return canonical order", async () => {
  let running = 0, peak = 0, calls = 0;
  const fetcher: typeof fetch = async (_url, init) => {
    calls++; running++; peak = Math.max(peak, running);
    await delay(calls === 1 ? 20 : 5);
    running--;
    return responseFor(String(init?.body));
  };
  const result = await evaluateCrowd(example, { apiKey: "test-key", fetcher });
  assert.equal(calls, 5);
  assert.equal(peak, 3);
  assert.equal(result.inputTokens, 1000);
  assert.deepEqual(result.reactions.map((p) => p.personId), people.map((p) => p.id));
});

test("retryable failure is retried once; provider text never leaks", async () => {
  let calls = 0;
  const fetcher: typeof fetch = async (_url, init) => {
    calls++;
    if (calls === 1) return new Response("sensitive provider body", { status: 429, headers: { "retry-after": "0" } });
    return responseFor(String(init?.body));
  };
  assert.equal((await evaluateCrowd(example, { apiKey: "test-key", fetcher })).reactions.length, 100);
  assert.equal(calls, 6);
  await assert.rejects(evaluateCrowd(example, { apiKey: "test-key", fetcher: async () => new Response("sensitive provider body", { status: 401 }) }),
    (error: unknown) => error instanceof JevError && error.status === 503 && !error.message.includes("sensitive"));
});

test("deadline cancels the crowd, and a failed batch never returns partial results", async () => {
  const fetcher: typeof fetch = async (_url, init) => {
    await delay(100, undefined, { signal: init?.signal ?? undefined });
    return responseFor(String(init?.body));
  };
  await assert.rejects(evaluateCrowd(example, { apiKey: "test-key", fetcher, deadlineMs: 5 }), JevError);
  await assert.rejects(evaluateCrowd(example, { apiKey: "test-key", fetcher: async () => Response.json({ answers: {} }) }), JevError);
});

test("client result validation rejects stale events, duplicates, and unknown IDs", () => {
  const valid = { requestId: "one", event: example, reactions: people.map((p) => ({ personId: p.id, reactionId: "neutral" })) };
  assert.equal(parseCrowdResult(valid, "one", example).reactions.length, 100);
  assert.throws(() => parseCrowdResult(valid, "two", example));
  assert.throws(() => parseCrowdResult(valid, "one", "different event"));
  assert.throws(() => parseCrowdResult({ ...valid, reactions: Array(100).fill(valid.reactions[0]) }, "one", example));
  assert.throws(() => parseCrowdResult({ ...valid, reactions: valid.reactions.slice(1) }, "one", example));
});

test("retry delay respects both seconds and HTTP-date formats", () => {
  assert.equal(retryDelay("2"), 2000);
  assert.equal(retryDelay("garbage"), 300);
  assert.ok(retryDelay(new Date(Date.now() + 10_000).toUTCString()) > 8000);
});

test("route rejects invalid input and unrelated browser origins before calling Jev", async () => {
  const { POST } = createGenerationHandlers({ environment: () => "development" });
  const invalid = await POST(new Request("http://localhost/api/react", { method: "POST", headers: { origin: "http://localhost", "content-type": "application/json" }, body: JSON.stringify({ requestId: "one", event: " " }) }));
  assert.equal(invalid.status, 400);
  const crossOrigin = await POST(new Request("http://localhost/api/react", { method: "POST", headers: { origin: "https://unrelated.example", "content-type": "application/json" }, body: JSON.stringify({ requestId: "one", event: example }) }));
  assert.equal(crossOrigin.status, 403);
});

test("real route accepts the browser Host when Next normalizes its internal URL", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "reaction-route-"));
  const { POST } = createGenerationHandlers({ path: join(directory, "runs.json"), environment: () => "development", moderate: async () => {} });
  const previous = process.env.TYPESAFE_API_KEY;
  process.env.TYPESAFE_API_KEY = "test-key";
  t.mock.method(globalThis, "fetch", async (_url: unknown, init: RequestInit) => responseFor(String(init.body)));
  try {
    const response = await POST(new Request("http://localhost:3100/api/react", {
      method: "POST", headers: { host: "127.0.0.1:3100", origin: "http://127.0.0.1:3100", "content-type": "application/json" },
      body: JSON.stringify({ requestId: "one", event: example }),
    }));
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.reactions.length, 100);
    assert.ok(!JSON.stringify(result).includes("test-key"));
  } finally {
    await rm(directory, { recursive: true, force: true });
    if (previous === undefined) delete process.env.TYPESAFE_API_KEY;
    else process.env.TYPESAFE_API_KEY = previous;
  }
});
