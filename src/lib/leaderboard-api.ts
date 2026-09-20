import { apiFailure, assertOrigin, isHosted, privateHeaders, readJson, throttle } from "@/lib/hosted";
import { isRecord } from "@/lib/crowd";
import { leaderboardIdentity, leaderboardStatus, verifiedRun, readLeaderboard, publishLeaderboard, clapLeaderboard, removeLeaderboard } from "@/lib/leaderboard-store";
import { moderateEvent } from "@/lib/moderation";
import { parsePlayer } from "@/lib/player";
import { renderPublicPreview } from "@/lib/public-preview";
import { saveSharedCrowd } from "@/lib/share-store";
import { requireOwner } from "@/lib/share-reports";
import { RunError } from "@/lib/run-store";

function runId(value: unknown): string {
  if (typeof value !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(value)) throw new RunError("input", "Choose a completed reaction.", 400);
  return value;
}
// Narrow dependencies keep API tests on temporary storage with no model calls.
const dependencies = { leaderboardIdentity, leaderboardStatus, verifiedRun, readLeaderboard, publishLeaderboard, clapLeaderboard, removeLeaderboard, moderateEvent, renderPublicPreview, saveSharedCrowd, requireOwner };
export function createLeaderboardHandlers(overrides: Partial<typeof dependencies> = {}) {
  const { leaderboardIdentity, leaderboardStatus, verifiedRun, readLeaderboard, publishLeaderboard, clapLeaderboard, removeLeaderboard, moderateEvent, renderPublicPreview, saveSharedCrowd, requireOwner } = { ...dependencies, ...overrides };
  async function GET(request: Request) {
    try {
      const identity = await leaderboardIdentity(request);
      const params = new URL(request.url).searchParams;
      if (params.has("runId")) return Response.json(await leaderboardStatus(runId(params.get("runId")), identity), { headers: privateHeaders });
      return Response.json(await readLeaderboard(identity, params.get("sort") === "impact" ? "impact" : "claps", params.has("entry") ? runId(params.get("entry")) : null), { headers: privateHeaders });
    } catch (error) { return apiFailure(error); }
  }
  async function POST(request: Request) {
    try {
      assertOrigin(request);
      const identity = await leaderboardIdentity(request);
      const input = await readJson(request, 2048);
      if (!isRecord(input) || Object.keys(input).some(key => !["action", "runId", "player", "actionId"].includes(key))) throw new RunError("input", "Invalid leaderboard request.", 400);
      const id = runId(input.runId);
      if (input.action === "remove") {
        await requireOwner(request);
        await removeLeaderboard(id);
        return Response.json({ removed: true }, { headers: privateHeaders });
      }
      if (input.action === "clap") {
        if (isHosted()) await throttle(`leaderboard-claps:${identity.ip}`, 180, 60);
        const entry = await clapLeaderboard(id, runId(input.actionId), identity);
        if (!entry) throw new RunError("missing", "This reaction is no longer on the leaderboard.", 404);
        return Response.json(entry, { headers: privateHeaders });
      }
      if (input.action !== "enter") throw new RunError("input", "Choose a leaderboard action.", 400);
      if (isHosted()) {
        await throttle(`leaderboard:${identity.ip}`, 20, 3600);
        if (identity.userId) await throttle(`leaderboard-user:${identity.userId}`, 20, 3600);
        await throttle("leaderboard-global", 20000, 86400);
      }
      let player;
      try { player = parsePlayer(input.player); }
      catch (error) { throw new RunError("input", (error as Error).message, 400); }
      const status = await leaderboardStatus(id, identity);
      if (status.state === "entered") return Response.json({ entered: true }, { headers: privateHeaders });
      if (!status.eligible || status.state === "removed") throw new RunError("ineligible", "Only your verified, completed reactions can enter the leaderboard.", 409);
      const result = await verifiedRun(id, identity);
      if (!result) throw new RunError("ineligible", "This completed reaction could not be verified.", 409);
      try { await moderateEvent(player.displayName, { signal: request.signal }); }
      catch (error) {
        if (error instanceof RunError && error.code === "content_blocked") throw new RunError("content_blocked", "Please choose a different display name.", 422);
        throw error;
      }
      await moderateEvent(result.event, { signal: request.signal });
      const png = await renderPublicPreview(result);
      const shareId = await saveSharedCrowd(result, identity.userId ?? identity.visitor, png);
      await publishLeaderboard(result, player, shareId, identity);
      return Response.json({ entered: true }, { headers: privateHeaders });
    } catch (error) { return apiFailure(error); }
  }

  return { GET, POST };
}
