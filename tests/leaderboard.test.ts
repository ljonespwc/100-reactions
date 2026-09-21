import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { people } from "../src/lib/crowd";
import { PLAYER_AVATARS, parsePlayer } from "../src/lib/player";
import { completedRun, reserve, startRun, finishRun, RunError } from "../src/lib/run-store";
import { curateGallery, giveClap, localLeaderboardEntry, publishLocalLeaderboard, readGallery } from "../src/lib/gallery-store";
import { createLeaderboardHandlers } from "../src/lib/leaderboard-api";
import { rankGallery } from "../src/lib/gallery";
import { leaderboardPage, parseLeaderboardPage } from "../src/lib/leaderboard-page";
import { scoreCrowd } from "../src/lib/impact";

const result = { requestId: "verified-1", event: "Everyone can understand their cat.", reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })) };
const player = { displayName: "Lance", avatar: "🦊" };
const credit = { player, shareId: "b".repeat(32) };
const request = (body: unknown, origin = "http://localhost:3100") => new Request("http://localhost:3100/api/leaderboard", { method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify(body) });

test("player identity allows simple names, never arbitrary avatars, emails or markup", () => {
  assert.equal(new Set(PLAYER_AVATARS).size, 48);
  for (const avatar of PLAYER_AVATARS) assert.equal(parsePlayer({ ...player, avatar }).avatar, avatar);
  assert.deepEqual(parsePlayer({ ...player, displayName: "  Zoë   O’Neil " }), { ...player, displayName: "Zoë O’Neil" });
  for (const patch of [{ displayName: "a" }, { displayName: "x".repeat(25) }, { displayName: "me@example.com" }, { displayName: "<script>" }, { displayName: "Hidden\u202etext" }, { avatar: "https://example.com/photo.png" }, { owner: true }]) assert.throws(() => parsePlayer({ ...player, ...patch }));
});

test("eligibility uses completed server results, isolates owners, and does not accept unfinished or failed runs", async t => {
  const dir = await mkdtemp(join(tmpdir(), "leaderboard-runs-")); t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, "runs.json");
  await reserve("guest-a", result, 100, false, path);
  assert.equal(await completedRun("guest-a", result.requestId, path), null);
  await startRun("guest-a", result.requestId, path);
  await finishRun("guest-a", result.requestId, result, path);
  assert.equal((await completedRun("guest-a", result.requestId, path))?.event, result.event);
  assert.equal(await completedRun("guest-b", result.requestId, path), null);
  assert.equal(await completedRun("guest-a", "imported-history-only", path), null);
  const failed = { ...result, requestId: "failed" };
  await reserve("guest-a", failed, 100, false, path); await finishRun("guest-a", failed.requestId, null, path);
  assert.equal(await completedRun("guest-a", failed.requestId, path), null);
});

test("publication is idempotent, removal cannot be undone by resubmitting, and gallery stays independent", async t => {
  const dir = await mkdtemp(join(tmpdir(), "leaderboard-store-")); t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, "leaderboard.json"), gallery = join(dir, "gallery.json");
  assert.deepEqual(await Promise.all(Array.from({ length: 4 }, () => publishLocalLeaderboard(result, credit, path))), [true, true, true, true]);
  assert.equal((await readGallery("guest", path)).length, 1);
  assert.equal((await readGallery("guest", gallery)).length, 0);
  await giveClap(result.requestId, "action", "guest", path); await giveClap(result.requestId, "action", "guest", path);
  assert.equal((await readGallery("guest", path))[0].claps, 1);
  for (let i = 0; i < 60; i++) await giveClap(result.requestId, `vote-${i}`, "guest", path);
  assert.equal((await readGallery("guest", path))[0].claps, 50);
  await curateGallery({ hide: result.requestId }, path);
  assert.equal(await publishLocalLeaderboard(result, credit, path), false);
  assert.equal((await localLeaderboardEntry(result.requestId, path))?.visible, false);
  assert.deepEqual(await readGallery("guest", path), []);
});

test("API rejects forged scores/results, cross-origin writes, unverified runs and non-owner removal", async t => {
  const previous = process.env.NODE_ENV; Object.assign(process.env, { NODE_ENV: "development" }); t.after(() => { if (previous === undefined) delete (process.env as Record<string, string | undefined>).NODE_ENV; else Object.assign(process.env, { NODE_ENV: previous }); });
  let published = 0, removed = 0, moderated = 0;
  let eligible = false;
  const handlers = createLeaderboardHandlers({
    leaderboardIdentity: async () => ({ ip: "guest", visitor: "guest", userId: null }),
    leaderboardStatus: async () => ({ eligible, state: eligible ? "available" : "unverified", player: null }),
    verifiedRun: async () => result,
    moderateEvent: async () => { moderated++; }, renderPublicPreview: async () => "png", saveSharedCrowd: async () => credit.shareId,
    publishLeaderboard: async (saved, who) => { assert.deepEqual(saved, result); assert.deepEqual(who, player); assert.equal(scoreCrowd(saved).score, 50); published++; },
    requireOwner: async () => { throw new RunError("owner", "Owner only", 403); }, removeLeaderboard: async () => { removed++; },
  });
  const body = { action: "enter", runId: result.requestId, player };
  for (const patch of [{ score: 100 }, { result: { reactions: [] } }, { crowdId: "fake" }]) assert.equal((await handlers.POST(request({ ...body, ...patch }))).status, 400);
  assert.equal((await handlers.POST(request(body, "https://other.example"))).status, 403);
  assert.equal((await handlers.POST(request(body))).status, 409);
  assert.equal((await handlers.POST(request({ action: "remove", runId: result.requestId }))).status, 403);
  assert.equal(published, 0); assert.equal(removed, 0); assert.equal(moderated, 0);
  eligible = true;
  assert.equal((await handlers.POST(request(body))).status, 200);
  assert.equal(published, 1); assert.equal(moderated, 2);
  const blocked = createLeaderboardHandlers({ leaderboardIdentity: async () => ({ ip: "guest", visitor: "guest", userId: null }), leaderboardStatus: async () => ({ eligible: true, state: "available", player: null }), verifiedRun: async () => result, moderateEvent: async () => { throw new RunError("content_blocked", "Blocked", 422); }, publishLeaderboard: async () => { published++; } });
  const response = await blocked.POST(request(body)); assert.equal(response.status, 422); assert.match((await response.json()).error, /display name/); assert.equal(published, 1);
});

test("rankings retain deterministic ties without a top-20 cutoff", () => {
  const entries = Array.from({ length: 25 }, (_, i) => ({ id: String(i).padStart(2, "0"), result, publishedAt: "2026-09-20T00:00:00Z", claps: i, yourClaps: 0, leaderboard: credit }));
  assert.equal(rankGallery(entries, "impact").length, 25);
  assert.equal(rankGallery(entries, "impact")[0].id, "00");
  assert.equal(rankGallery(entries, "claps")[0].id, "24");
});

test("leaderboard batches reach every entry, preserve ties and report absolute rank offsets", () => {
  const entries = Array.from({ length: 45 }, (_, i) => {
    const id = `run-${String(i).padStart(3, "0")}`;
    return { id, result: { ...result, requestId: id, crowdId: "everyday-people", crowdVersion: 1 }, publishedAt: "2026-09-20T00:00:00Z", claps: i, yourClaps: 0, leaderboard: credit };
  });
  const first = leaderboardPage([...entries].reverse(), "impact", null);
  assert.equal(first.entries.length, 20); assert.equal(first.total, 45); assert.equal(first.offset, 0);
  assert.equal(first.previous, null); assert.equal(first.next, "run-020");
  const middle = leaderboardPage(entries, "impact", "run-024");
  assert.equal(middle.offset + middle.entries.findIndex(e => e.id === "run-024") + 1, 25);
  assert.equal(middle.previous, "run-019"); assert.equal(middle.next, "run-040");
  const last = leaderboardPage(entries, "impact", middle.next);
  assert.equal(last.offset, 40); assert.equal(last.entries.length, 5); assert.equal(last.next, null);
  const applauded = leaderboardPage(entries, "claps", "run-000");
  assert.equal(applauded.offset + applauded.entries.findIndex(e => e.id === "run-000") + 1, 45);
  assert.deepEqual(parseLeaderboardPage(middle), middle);
  assert.throws(() => parseLeaderboardPage({ ...middle, offset: -1 }));
  assert.throws(() => parseLeaderboardPage({ ...middle, total: 1 }));
  assert.throws(() => parseLeaderboardPage({ ...middle, next: "<invalid>" }));
  assert.deepEqual(leaderboardPage(entries, "impact", "removed"), first);
});

test("leaderboard GET forwards the requested entry and sort without exposing private eligibility", async () => {
  const page = leaderboardPage([], "impact", null);
  const handlers = createLeaderboardHandlers({
    leaderboardIdentity: async () => ({ ip: "guest", visitor: "guest", userId: null }),
    readLeaderboard: async (_identity, ranking, selected) => {
      assert.equal(ranking, "impact"); assert.equal(selected, "run-024"); return page;
    },
  });
  const response = await handlers.GET(new Request("http://localhost:3100/api/leaderboard?sort=impact&entry=run-024"));
  assert.deepEqual(await response.json(), page);
  const defaultResponse = await handlers.GET(new Request("http://localhost:3100/api/leaderboard?entry=run-024"));
  assert.deepEqual(await defaultResponse.json(), page);
  assert.equal((await handlers.GET(new Request("http://localhost:3100/api/leaderboard?entry=%3Cbad%3E"))).status, 400);
});
