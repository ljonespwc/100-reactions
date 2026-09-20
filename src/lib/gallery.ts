import { isRecord, parseCrowdResult, parseSavedEvent, type CrowdResult } from "./crowd";
import { scoreCrowd } from "./impact";
import { parseLeaderboardCredit, type LeaderboardCredit } from "./player";

export const CLAP_LIMIT = 50;
export type LeaderboardRanking = "claps" | "impact";
export type GalleryEntry = { id: string; publishedAt: string; result: CrowdResult; claps: number; yourClaps: number; leaderboard?: LeaderboardCredit };

export function parseGallery(value: unknown): GalleryEntry[] {
  if (!isRecord(value) || !Array.isArray(value.entries)) throw new Error("The collection couldn't be read.");
  const seen = new Set<string>();
  return value.entries.map((entry) => {
    if (!isRecord(entry) || typeof entry.id !== "string" || seen.has(entry.id) ||
      typeof entry.publishedAt !== "string" || !Number.isFinite(Date.parse(entry.publishedAt)) ||
      !Number.isSafeInteger(entry.claps) || (entry.claps as number) < 0 ||
      !Number.isInteger(entry.yourClaps) || (entry.yourClaps as number) < 0 ||
      (entry.yourClaps as number) > CLAP_LIMIT || (entry.claps as number) < (entry.yourClaps as number)) throw new Error("Invalid collection entry.");
    const { requestId, event } = parseSavedEvent(entry.result);
    if (requestId !== entry.id) throw new Error("Invalid collection identity.");
    seen.add(entry.id);
    return { id: entry.id, publishedAt: entry.publishedAt, result: parseCrowdResult(entry.result, requestId, event), claps: entry.claps as number, yourClaps: entry.yourClaps as number,
      ...(entry.leaderboard === undefined ? {} : { leaderboard: parseLeaderboardCredit(entry.leaderboard) }) };
  });
}

export function rankGallery(entries: GalleryEntry[], ranking: LeaderboardRanking = "claps") {
  // Score once per crowd, and keep the two metrics independent, including ties.
  return entries.map((entry) => ({ entry, value: ranking === "impact" ? scoreCrowd(entry.result).score : entry.claps }))
    .sort((a, b) => b.value - a.value || Date.parse(a.entry.publishedAt) - Date.parse(b.entry.publishedAt) || a.entry.id.localeCompare(b.entry.id))
    .slice(0, 20).map(({ entry }) => entry);
}
