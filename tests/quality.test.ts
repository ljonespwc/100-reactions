import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { readBody } from "../src/lib/request-body";
import { requestJson, RequestError } from "../src/lib/client-request";
import { decodeHistoryCursor, readHistoryPage } from "../src/lib/history-page";

test("oversized body rejects even when stream cancellation never settles; exact bytes survive", async () => {
  let cancelled = false;
  const stream = new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array(11)); },
    cancel() { cancelled = true; return new Promise<void>(() => {}); },
  });
  const request = new Request("http://localhost", { method: "POST", body: stream, duplex: "half" } as RequestInit);
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      assert.rejects(readBody(request, 10), /too large/),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("Rejection hung")), 200); }),
    ]);
    assert.equal(cancelled, true);
    const bytes = Buffer.from([0, 255, 13, 10, 123, 125]);
    assert.deepEqual(await readBody(new Request("http://localhost", { method: "POST", body: bytes }), bytes.length), bytes);
  } finally { clearTimeout(timer); }
});

test("client requests provide usable errors for HTML, empty JSON, network errors and timeout; never retry", async t => {
  for (const response of [new Response("<html>Bad gateway</html>", { status: 502 }), new Response("", { status: 200 }), Response.json(null)]) {
    const fetcher = t.mock.method(globalThis, "fetch", async () => response);
    await assert.rejects(requestJson("/api/example", { message: "Please retry this action." }), /Please retry this action/);
    assert.equal(fetcher.mock.callCount(), 1);
    fetcher.mock.restore();
  }
  const failure = t.mock.method(globalThis, "fetch", async () => { throw new TypeError("Failed to fetch"); });
  await assert.rejects(requestJson("/api/example", { message: "Couldn’t connect." }), /Couldn’t connect/);
  failure.mock.restore();
  const structured = t.mock.method(globalThis, "fetch", async () => Response.json({ error: "Please wait a minute." }, { status: 429 }));
  await assert.rejects(requestJson("/api/example", { message: "Fallback" }), error => error instanceof RequestError && error.status === 429 && error.message === "Please wait a minute.");
  structured.mock.restore();
  const stalled = t.mock.method(globalThis, "fetch", async (_url: RequestInfo | URL, options?: RequestInit) => new Promise<Response>((_resolve, reject) => {
    options?.signal?.addEventListener("abort", () => reject(options.signal?.reason), { once: true });
  }));
  const keepAlive = setTimeout(() => {}, 300);
  try {
    await assert.rejects(requestJson("/api/example", { message: "Couldn’t finish.", timeoutMs: 10 }), /timed out/);
    assert.equal(stalled.mock.callCount(), 1);
  } finally { clearTimeout(keepAlive); }
});

test("history pagination traverses equal timestamps without gaps and retains microsecond precision", async () => {
  const timestamp = "2026-09-19T03:04:05.123456+00:00";
  const rows = Array.from({ length: 105 }, (_, i) => ({ request_id: `run-${String(104 - i).padStart(3, "0")}`, saved_at: timestamp, result: { requestId: `run-${String(104 - i).padStart(3, "0")}` } }));
  let requests = 0;
  const db = createClient("https://example.supabase.co", "test-key", { global: { fetch: async input => {
    requests++;
    const url = new URL(String(input));
    assert.equal(url.searchParams.get("user_id"), "eq.account-a");
    assert.equal(url.searchParams.get("limit"), "51");
    assert.equal(url.searchParams.get("order"), "saved_at.desc,request_id.desc");
    const filter = url.searchParams.get("or");
    const lastId = filter?.match(/request_id\.lt\.(run-\d+)\)\)$/)?.[1];
    if (filter) {
      assert.ok(lastId);
      assert.ok(filter.includes(timestamp));
    }
    return Response.json(rows.filter(row => !lastId || row.request_id < lastId).slice(0, 51));
  } } });
  let cursor: string | null = null;
  const ids: string[] = [];
  do {
    const page = await readHistoryPage(db, "account-a", cursor);
    assert.ok(page.entries.length <= 50);
    ids.push(...page.entries.map(row => row.requestId));
    cursor = page.nextCursor;
    if (cursor) assert.equal(decodeHistoryCursor(cursor)?.savedAt, timestamp);
  } while (cursor);
  assert.equal(requests, 3);
  assert.deepEqual(ids, rows.map(row => row.request_id));
  for (const bad of ["bad!", Buffer.from(JSON.stringify({ savedAt: timestamp, requestId: "id),user_id.eq.other" })).toString("base64url")]) {
    await assert.rejects(readHistoryPage(db, "account-a", bad), /history page/);
  }
  assert.equal(requests, 3, "invalid cursors never reach storage");
});
