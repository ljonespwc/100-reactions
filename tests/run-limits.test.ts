import { crowdIdentity } from "../src/lib/crowd-catalog";
import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { allowance, reserve, startRun, finishRun } from "../src/lib/run-store";
import { createGenerationHandlers, localUnlimitedAllowed } from "../src/lib/generation-api";
import { evaluateCrowd } from "../src/lib/jev";
import { people } from "../src/lib/crowd";
import { FREE_RUNS, configuredDailyLimit } from "../src/lib/run-policy";

const event = "Everyone gets a three-day weekend.";
const result = (requestId: string) => ({ requestId, event, reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })) });
async function fixture(t: test.TestContext) { const dir = await mkdtemp(join(tmpdir(), "reaction-limits-")); t.after(() => rm(dir, { recursive: true, force: true })); return join(dir, "runs.json"); }
const request = (id: string, changes: Record<string, unknown> = {}) => new Request("http://localhost:3100/api/react", { method: "POST", headers: { host: "127.0.0.1:3100", origin: "http://127.0.0.1:3100", "content-type": "application/json" }, body: JSON.stringify({ requestId: id, event, ...changes }) });

test("three previously used free runs leave seven without resetting the ledger", async t => {
  const path = await fixture(t);
  for (let i = 0; i < 3; i++) {
    await reserve("returning", { requestId: `previous-${i}`, event }, 100, false, path);
    await startRun("returning", `previous-${i}`, path);
    await finishRun("returning", `previous-${i}`, result(`previous-${i}`), path);
  }
  assert.equal((await allowance("returning", 100, path)).remaining, 7);
});

test("daily policy accepts the 10000-run setting and fails closed on invalid settings", () => {
  assert.equal(configuredDailyLimit(undefined), 10000);
  assert.equal(configuredDailyLimit("10000"), 10000);
  assert.equal(configuredDailyLimit("100"), 100);
  assert.equal(configuredDailyLimit("1"), 1);
  for (const raw of ["", " ", "0", "-1", "1.5", "10001", "Infinity", "NaN", "unlimited"]) assert.throws(() => configuredDailyLimit(raw));
});

test("the larger daily cap admits work beyond 100 but still serializes the final slot", async t => {
  const path = await fixture(t), now = Date.now();
  await reserve("seed", { requestId: "seed", event }, 10000, false, path, now);
  await startRun("seed", "seed", path, now);
  await finishRun("seed", "seed", null, path);
  const store = JSON.parse(await readFile(path, "utf8"));
  const seed = store.runs[0];
  store.runs = Array.from({ length: 9999 }, (_, i) => ({ ...seed, requestId: `seed-${i}` }));
  await writeFile(path, JSON.stringify(store));
  assert.equal((await allowance("fresh", 10000, path, now)).available, true);
  const race = await Promise.allSettled([reserve("fresh-a", { requestId: "final-a", event }, 10000, false, path, now), reserve("fresh-b", { requestId: "final-b", event }, 10000, false, path, now)]);
  assert.equal(race.filter(r => r.status === "fulfilled").length, 1);
  assert.equal((await allowance("another", 10000, path, now)).reason, "daily_limit");
  assert.equal((await allowance("seed", 10000, path, now)).remaining, 0);
});

test("atomic reservations cap lifetime and daily runs; retries replay and identities stay isolated", async t => {
  const path = await fixture(t), now = Date.parse("2026-09-18T23:59:00Z");
  for (let i = 0; i < FREE_RUNS - 1; i++) { await reserve("one", { requestId: `run-${i}`, event }, 100, false, path, now); await startRun("one", `run-${i}`, path, now); await finishRun("one", `run-${i}`, result(`run-${i}`), path); }
  const race = await Promise.allSettled([reserve("one", { requestId: "last-a", event }, 100, false, path, now), reserve("one", { requestId: "last-b", event }, 100, false, path, now)]);
  assert.equal(race.filter(r => r.status === "fulfilled").length, 1);
  assert.equal((await allowance("one", 100, path, now)).remaining, 0);
  assert.equal((await allowance("two", 100, path, now)).remaining, FREE_RUNS);
  const replay = await reserve("one", { requestId: "run-0", event }, 100, true, path, now);
  assert.deepEqual(replay.result, { ...result("run-0"), ...crowdIdentity() });
  await assert.rejects(reserve("one", { requestId: "run-0", event: "Different" }, 100, false, path, now), /another event/);
  await assert.rejects(reserve("two", { requestId: "daily", event }, 3, false, path, now), /Today/);
  // New UTC day resets only the global cap; consumed lifetime runs persist.
  await reserve("two", { requestId: "tomorrow", event }, 3, false, path, now + 86400000);
  assert.equal((await allowance("one", 100, path, now + 86400000)).remaining, 1); // expired unstarted final reservation released
  const raw = await readFile(path, "utf8"); assert.ok(!raw.includes('"owner":"one"'));
});

test("pre-provider failures release slots; started/expired runs retain them; corrupt stores fail closed", async t => {
  const path = await fixture(t), now = Date.now();
  await reserve("one", { requestId: "unstarted", event }, 100, false, path, now);
  await finishRun("one", "unstarted", null, path);
  assert.equal((await allowance("one", 100, path, now)).remaining, FREE_RUNS);
  await reserve("one", { requestId: "started", event }, 100, false, path, now);
  await startRun("one", "started", path, now);
  await assert.rejects(reserve("one", { requestId: "parallel", event }, 100, false, path, now), /Another crowd/);
  assert.equal((await allowance("one", 100, path, now + 61000)).remaining, FREE_RUNS - 1);
  await assert.rejects(reserve("one", { requestId: "started", event }, 100, false, path, now + 61000), /used one run/);
  await assert.rejects(reserve("one", { requestId: "paused", event }, 100, true, path, now), /paused/);
  await writeFile(path, "broken");
  await assert.rejects(reserve("one", { requestId: "broken", event }, 100, false, path));
  assert.equal(await readFile(path, "utf8"), "broken");
});

test("HTTP pipeline meters ten real-shaped evaluations and zero calls for eleventh/replay/invalid input", async t => {
  const path = await fixture(t); let calls = 0;
  const evaluate: typeof evaluateCrowd = (event, options) => evaluateCrowd(event, { ...options, fetcher: async (_url, init) => {
    calls++; const body = JSON.parse(String(init?.body));
    return Response.json({ answers: Object.fromEntries(Object.keys(body.questions).map(id => [id, { type: "choice", choice: "happy" }])) });
  } });
  const config = { path, environment: () => "development", moderate: async () => {}, apiKey: () => "test-key", evaluate };
  const { POST } = createGenerationHandlers(config);
  for (let i = 0; i < FREE_RUNS; i++) { const response = await POST(request(`http-${i}`)); assert.equal(response.status, 200); assert.equal((await response.json()).allowance.remaining, FREE_RUNS - 1 - i); }
  assert.equal(calls, FREE_RUNS * 5);
  assert.equal((await createGenerationHandlers(config).POST(request("eleventh", { email: "different@example.com" }))).status, 400);
  const blocked = await createGenerationHandlers(config).POST(request("eleventh")); assert.equal(blocked.status, 429); assert.equal((await blocked.json()).code, "free_limit");
  assert.equal((await POST(request("http-0"))).status, 200); assert.equal(calls, FREE_RUNS * 5);
  for (const changes of [{ event: "😀".repeat(501) }, { model: "anything" }, { event: " " }]) assert.equal((await POST(request("invalid", changes))).status, 400);
  const large = request("large", { event: "x".repeat(10000) }); assert.equal((await POST(large)).status, 413);
  assert.equal((await POST(new Request("http://localhost:3100/api/react", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }))).status, 403);
  assert.equal(calls, FREE_RUNS * 5);
});

test("production, pause, missing key and corrupt ledger admit no paid work", async t => {
  const path = await fixture(t); let calls = 0;
  const evaluate: typeof evaluateCrowd = (event, options) => evaluateCrowd(event, { ...options, fetcher: async () => { calls++; throw new Error("must not run"); } });
  const base = { path, environment: () => "development", moderate: async () => {}, apiKey: () => "", evaluate };
  assert.equal((await createGenerationHandlers({ ...base, environment: () => "production" }).POST(request("production"))).status, 503);
  assert.equal((await createGenerationHandlers({ ...base, paused: () => true }).POST(request("paused"))).status, 503);
  const missing = await createGenerationHandlers(base).POST(request("missing")); assert.equal(missing.status, 503); assert.equal((await missing.json()).allowance.remaining, FREE_RUNS);
  await writeFile(path, "corrupt");
  assert.equal((await createGenerationHandlers({ ...base, moderate: async () => {}, apiKey: () => "key" }).POST(request("corrupt"))).status, 503);
  assert.equal(calls, 0); assert.equal(await readFile(path, "utf8"), "corrupt");
});

test("one durable provider-start callback covers concurrent batches and retries", async () => {
  let starts = 0, calls = 0;
  await evaluateCrowd(event, { apiKey: "test", onProviderStart: async () => { starts++; }, fetcher: async (_url, init) => {
    assert.equal(starts, 1); calls++;
    if (calls === 1) return new Response(null, { status: 429, headers: { "retry-after": "0" } });
    const body = JSON.parse(String(init?.body)); return Response.json({ answers: Object.fromEntries(Object.keys(body.questions).map(id => [id, { type: "choice", choice: "happy" }])) });
  } });
  assert.equal(starts, 1); assert.equal(calls, 6);
});

test("the last daily slot is atomic across connections and forwarding headers cannot reset local quota", async t => {
  const path = await fixture(t);
  const race = await Promise.allSettled([reserve("a", { requestId: "a", event }, 1, false, path), reserve("b", { requestId: "b", event }, 1, false, path)]);
  assert.equal(race.filter(r => r.status === "fulfilled").length, 1);
  const localPath = join(await mkdtemp(join(tmpdir(), "reaction-local-")), "runs.json");
  t.after(() => rm(join(localPath, ".."), { recursive: true, force: true }));
  for (let i = 0; i < FREE_RUNS; i++) { await reserve("local-loopback", { requestId: `used-${i}`, event }, 100, false, localPath); await startRun("local-loopback", `used-${i}`, localPath); await finishRun("local-loopback", `used-${i}`, result(`used-${i}`), localPath); }
  const r = request("spoofed"); r.headers.set("x-forwarded-for", "203.0.113.42"); r.headers.set("x-real-ip", "198.51.100.1"); r.headers.set("cookie", "new-browser=true");
  const response = await createGenerationHandlers({ path: localPath, environment: () => "development" }).POST(r);
  assert.equal(response.status, 429); assert.equal((await response.json()).code, "free_limit");
});

test("provider failures consume a run once and storage-start failure sends nothing upstream", async t => {
  const path = await fixture(t); let calls = 0;
  const evaluate: typeof evaluateCrowd = (event, options) => evaluateCrowd(event, { ...options, fetcher: async () => { calls++; return new Response(null, { status: 401 }); } });
  const { POST } = createGenerationHandlers({ path, environment: () => "development", moderate: async () => {}, apiKey: () => "test-key", evaluate });
  const response = await POST(request("failed"));
  assert.equal(response.status, 503); const data = await response.json(); assert.equal(data.allowance.remaining, FREE_RUNS - 1); assert.match(data.error, /used one run/);
  const before = calls; assert.equal((await POST(request("failed"))).status, 409); assert.equal(calls, before);
  await assert.rejects(evaluateCrowd(event, { apiKey: "test", onProviderStart: async () => { throw new Error("disk unavailable"); }, fetcher: async () => { calls++; throw new Error("must not fetch"); } }));
  assert.equal(calls, before);
});

test("oversized streams stop reading at the byte ceiling without reserving a run", async t => {
  const path = await fixture(t); let pulled = 0, cancelled = false;
  const stream = new ReadableStream({ pull(controller) { pulled++; controller.enqueue(new Uint8Array(4096)); }, cancel() { cancelled = true; } });
  const r = new Request("http://localhost/api/react", { method: "POST", headers: { origin: "http://localhost", "content-type": "application/json" }, body: stream, duplex: "half" } as RequestInit);
  assert.equal((await createGenerationHandlers({ path, environment: () => "development" }).POST(r)).status, 413);
  assert.ok(cancelled); assert.ok(pulled <= 4); assert.equal((await allowance("local-loopback", 100, path)).remaining, FREE_RUNS);
});


test("unlimited testing is an explicit local-development-only opt-in", () => {
  const local = { NODE_ENV: "development", LOCAL_UNLIMITED_RUNS: "true" };
  assert.equal(localUnlimitedAllowed(local), true);
  for (const env of [{ ...local, NODE_ENV: "production" }, { ...local, NODE_ENV: "test" }, { ...local, VERCEL: "1" }, { ...local, APP_BACKEND: "supabase" }, { ...local, LOCAL_UNLIMITED_RUNS: "false" }, { NODE_ENV: "development" }]) {
    assert.equal(localUnlimitedAllowed(env), false);
  }
});

test("local unlimited runs bypass exhausted quotas without consuming normal allowance; replay, pause and validation remain", async t => {
  const path = await fixture(t); let calls = 0, checks = 0;
  const evaluate: typeof evaluateCrowd = (event, options) => evaluateCrowd(event, { ...options, fetcher: async (_url, init) => {
    calls++; const body = JSON.parse(String(init?.body));
    return Response.json({ answers: Object.fromEntries(Object.keys(body.questions).map(id => [id, { type: "choice", choice: "happy" }])) });
  } });
  const config = { path, environment: () => "development", moderate: async () => { checks++; }, apiKey: () => "test-key", evaluate };
  const normal = createGenerationHandlers(config);
  for (let i = 0; i < FREE_RUNS; i++) assert.equal((await normal.POST(request(`normal-${i}`))).status, 200);
  const dev = createGenerationHandlers({ ...config, dailyLimit: () => 1, localUnlimited: () => true });
  for (let i = 0; i < 5; i++) {
    const response = await dev.POST(request(`dev-${i}`)); assert.equal(response.status, 200);
    const a = (await response.json()).allowance;
    assert.equal(a.localUnlimited, true); assert.equal(a.available, true); assert.equal(a.remaining, 0);
  }
  assert.equal(checks, FREE_RUNS + 5); assert.equal(calls, (FREE_RUNS + 5) * 5);
  assert.equal((await dev.POST(request("dev-0"))).status, 200); assert.equal(calls, (FREE_RUNS + 5) * 5);
  assert.equal((await normal.POST(request("still-limited"))).status, 429);
  assert.equal((await allowance("fresh", FREE_RUNS + 1, path)).available, true); // Only the ten metered runs counted.
  const status = await dev.status(new Request("http://localhost:3100/api/allowance"));
  assert.equal((await status.json()).allowance.localUnlimited, true);
  assert.equal((await dev.POST(request("bad", { event: "x".repeat(501) }))).status, 400);
  assert.equal((await dev.POST(request("injected", { localUnlimited: true }))).status, 400);
  const foreign = request("foreign"); foreign.headers.set("host", "example.com");
  assert.equal((await dev.POST(foreign)).status, 403);
  assert.equal((await createGenerationHandlers({ ...config, localUnlimited: () => true, environment: () => "production" }).POST(request("production"))).status, 503);
  assert.equal((await createGenerationHandlers({ ...config, localUnlimited: () => true, paused: () => true }).POST(request("paused"))).status, 503);
  await reserve("local-loopback", { requestId: "active-dev", event }, 1, false, path, Date.now(), true);
  assert.equal((await dev.POST(request("parallel-dev"))).status, 409);
  assert.equal(calls, (FREE_RUNS + 5) * 5);
});
