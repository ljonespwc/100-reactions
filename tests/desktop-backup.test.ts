import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { people } from "../src/lib/crowd";
import { parseHistory, type SavedCrowd } from "../src/lib/history";
import { backUpHistory } from "../src/lib/desktop-backup";
import { POST } from "../src/app/api/history-backup/route";

test("Desktop JSON can restore complete history and retains prior runs across concurrent or empty updates", async () => {
  const directory = await mkdtemp(join(tmpdir(), "reactions-backup-"));
  const destination = join(directory, "history.json");
  const first: SavedCrowd = { requestId: "first", event: "A saved event", savedAt: "2026-09-18T20:00:00Z",
    reactions: people.map((p) => ({ personId: p.id, reactionId: "happy" })) };
  const second = { ...first, requestId: "second", savedAt: "2026-09-18T21:00:00Z" };
  try {
    await Promise.all([backUpHistory([first], destination), backUpHistory([second], destination)]);
    await backUpHistory([], destination);
    await backUpHistory([second], destination);
    const raw = await readFile(destination, "utf8");
    assert.deepEqual(parseHistory(raw), [second, first]);
    const document = JSON.parse(raw);
    assert.equal(document.people.length, 100);
    assert.equal(document.palette.length, 100);
    assert.equal(document.palette.find((r: { id: string }) => r.id === "happy").emoji, "😀");
    await writeFile(destination, "existing unreadable backup");
    await assert.rejects(backUpHistory([first], destination));
    assert.equal(await readFile(destination, "utf8"), "existing unreadable backup");
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test("backup endpoint rejects production, cross-origin, non-local and invalid requests before file access", async () => {
  const prior = process.env.NODE_ENV;
  const request = (origin: string, host = "127.0.0.1:3100", body = "invalid") => new Request("http://localhost:3100/api/history-backup", {
    method: "POST", headers: { host, origin, "Content-Type": "application/json" }, body,
  });
  try {
    Object.assign(process.env, { NODE_ENV: "production" });
    assert.equal((await POST(request("http://127.0.0.1:3100"))).status, 404);
    Object.assign(process.env, { NODE_ENV: "development" });
    assert.equal((await POST(request("https://unrelated.example"))).status, 403);
    assert.equal((await POST(request("http://other.example", "other.example"))).status, 403);
    assert.equal((await POST(request("http://127.0.0.1:3100"))).status, 400);
    assert.equal((await POST(request("http://127.0.0.1:3100", undefined, '{"version":1,"entries":[]}'))).status, 200);
  } finally {
    if (prior === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
    else Object.assign(process.env, { NODE_ENV: prior });
  }
});
