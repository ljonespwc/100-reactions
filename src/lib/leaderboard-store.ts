import { join } from "node:path";
import { parseCrowdResult, type CrowdResult } from "./crowd";
import { parseGallery, type LeaderboardRanking } from "./gallery";
import { leaderboardPage, parseLeaderboardPage } from "./leaderboard-page";
import { curateGallery, giveClap, localLeaderboardEntry, publishLocalLeaderboard, readGallery } from "./gallery-store";
import { context, isHosted, rpc, service, trustedIp } from "./hosted";
import { IMPACT_VERSION, scoreCrowd } from "./impact";
import { parsePlayer, type Player } from "./player";
import { completedRun, RunError } from "./run-store";
import { localBlocked, type ShareReport } from "./share-reports";

export const LEADERBOARD_PATH = join(process.cwd(), ".local", "leaderboard.json");
export type LeaderboardIdentity = { ip: string; visitor: string; userId: string | null };
export async function leaderboardIdentity(request: Request): Promise<LeaderboardIdentity> {
  if (!isHosted()) { trustedIp(request); return { ip: "local-loopback", visitor: "local-loopback", userId: null }; }
  const c = await context(request);
  return { ip: c.ip, visitor: c.visitor, userId: c.user?.id ?? null };
}
const args = (identity: LeaderboardIdentity) => ({ p_ip: identity.ip, p_user: identity.userId });

export async function verifiedRun(id: string, identity: LeaderboardIdentity): Promise<CrowdResult | null> {
  if (!isHosted()) return completedRun(identity.visitor, id);
  const { data, error } = await service().from("app_runs").select("result,status,user_id,visitor,event").eq("request_id", id).maybeSingle();
  if (error) throw new Error("Run verification unavailable");
  if (!data || data.status !== "complete" || (data.user_id ? data.user_id !== identity.userId : data.visitor !== identity.visitor)) return null;
  return parseCrowdResult(data.result, id, data.event);
}
export async function leaderboardStatus(id: string, identity: LeaderboardIdentity) {
  // Verify ownership before disclosing whether this private run has an entry.
  const result = await verifiedRun(id, identity);
  let player: Player | null = null;
  if (isHosted() && identity.userId) {
    const { data, error } = await service().from("app_player_profiles").select("display_name,avatar").eq("user_id", identity.userId).maybeSingle();
    if (error) throw new Error("Player profile unavailable");
    if (data) player = parsePlayer({ displayName: data.display_name, avatar: data.avatar });
  }
  if (!result) return { eligible: false, state: "unverified", player };
  if (isHosted()) {
    const { data, error } = await service().from("app_leaderboard").select("removed_at,app_shares(disabled_at)").eq("id", id).maybeSingle();
    if (error) throw new Error("Entry unavailable");
    const share = data?.app_shares as unknown as { disabled_at: string | null } | null;
    return { eligible: true, state: data ? data.removed_at || share?.disabled_at ? "removed" : "entered" : "available", player };
  }
  const entry = await localLeaderboardEntry(id, LEADERBOARD_PATH);
  return { eligible: true, state: await localBlocked(result.event) || entry && !entry.visible ? "removed" : entry ? "entered" : "available", player };
}
export async function readLeaderboard(identity: LeaderboardIdentity, ranking: LeaderboardRanking, selected: string | null = null) {
  if (isHosted()) return parseLeaderboardPage(await rpc("app_read_leaderboard", { ...args(identity), p_sort: ranking, p_entry: selected }));
  const entries = await readGallery(identity.ip, LEADERBOARD_PATH);
  const allowed = await Promise.all(entries.map(async entry => await localBlocked(entry.result.event) ? null : entry));
  return leaderboardPage(allowed.filter(entry => entry !== null), ranking, selected);
}
export async function publishLeaderboard(result: CrowdResult, player: Player, shareId: string, identity: LeaderboardIdentity) {
  const score = scoreCrowd(result).score;
  const accepted = isHosted()
    ? await rpc<boolean>("app_enter_leaderboard", { p_id: result.requestId, p_visitor: identity.visitor, p_user: identity.userId,
      p_name: player.displayName, p_avatar: player.avatar, p_share: shareId, p_score: score, p_version: IMPACT_VERSION })
    : !await localBlocked(result.event) && await publishLocalLeaderboard(result, { player, shareId }, LEADERBOARD_PATH);
  if (!accepted) throw new RunError("ineligible", "This reaction is no longer eligible for the leaderboard.", 409);
}
export async function clapLeaderboard(id: string, action: string, identity: LeaderboardIdentity) {
  if (isHosted()) {
    const data = await rpc("app_leaderboard_clap", { ...args(identity), p_entry: id, p_action: action });
    return data ? parseGallery({ entries: [data] })[0] : null;
  }
  const entry = await localLeaderboardEntry(id, LEADERBOARD_PATH);
  if (!entry || await localBlocked(entry.result.event)) return null;
  return giveClap(id, action, identity.ip, LEADERBOARD_PATH);
}
export async function removeLeaderboard(id: string) {
  if (isHosted()) {
    const { error } = await service().from("app_leaderboard").update({ removed_at: new Date().toISOString() }).eq("id", id);
    if (error) throw new Error("Removal unavailable");
  } else await curateGallery({ hide: id }, LEADERBOARD_PATH);
}

export async function creditReportedEntries(reports: ShareReport[]): Promise<ShareReport[]> {
  if (!reports.length) return reports;
  const players = new Map<string, Player>();
  if (isHosted()) {
    const { data, error } = await service().from("app_leaderboard").select("share_id,display_name,avatar").in("share_id", reports.map(report => report.share_id));
    if (error) throw new Error("Reported entries unavailable");
    for (const row of data ?? []) players.set(row.share_id, { displayName: row.display_name, avatar: row.avatar });
  } else {
    for (const entry of await readGallery("local-loopback", LEADERBOARD_PATH)) if (entry.leaderboard) players.set(entry.leaderboard.shareId, entry.leaderboard.player);
  }
  return reports.map(report => ({ ...report, ...(players.has(report.share_id) ? { player: players.get(report.share_id)! } : {}) }));
}
