import { isRecord } from "./crowd";
import { parseGallery, rankGallery, type GalleryEntry, type LeaderboardRanking } from "./gallery";

export const LEADERBOARD_PAGE_SIZE = 20;
export type LeaderboardPage = { entries: GalleryEntry[]; offset: number; total: number; previous: string | null; next: string | null };

// The batch size limits payloads, never eligibility or a player's visible rank.
export function leaderboardPage(entries: GalleryEntry[], ranking: LeaderboardRanking, selected: string | null): LeaderboardPage {
  const ordered = rankGallery(entries, ranking);
  const index = selected ? ordered.findIndex(entry => entry.id === selected) : 0;
  const offset = Math.floor(Math.max(0, index) / LEADERBOARD_PAGE_SIZE) * LEADERBOARD_PAGE_SIZE;
  return { entries: ordered.slice(offset, offset + LEADERBOARD_PAGE_SIZE), offset, total: ordered.length,
    previous: ordered[offset - 1]?.id ?? null, next: ordered[offset + LEADERBOARD_PAGE_SIZE]?.id ?? null };
}

export function parseLeaderboardPage(value: unknown): LeaderboardPage {
  const entries = parseGallery(value);
  if (!isRecord(value) || !Number.isSafeInteger(value.offset) || (value.offset as number) < 0 ||
    !Number.isSafeInteger(value.total) || (value.total as number) < (value.offset as number) + entries.length ||
    entries.length > LEADERBOARD_PAGE_SIZE ||
    ![value.previous, value.next].every(id => id === null || typeof id === "string" && /^[a-zA-Z0-9-]{1,80}$/.test(id))) {
    throw new Error("The leaderboard couldn't be read.");
  }
  return { entries, offset: value.offset as number, total: value.total as number,
    previous: value.previous as string | null, next: value.next as string | null };
}
