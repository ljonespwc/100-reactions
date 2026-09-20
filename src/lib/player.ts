import { isRecord } from "./crowd";

export const PLAYER_AVATARS = [
  "😎", "🤖", "🦊", "🐸", "🐙", "🦄", "🚀", "🌵", "🍋", "🎯", "👻", "🔥",
  "🤩", "🥳", "🧐", "😈", "👽", "💀", "🐱", "🐶", "🐼", "🐨", "🐯", "🦁",
  "🐵", "🦉", "🐧", "🦋", "🐝", "🐢", "🦖", "🐳", "🦈", "🦀", "🍄", "🌻",
  "🍉", "🍒", "🍍", "🥑", "🍕", "🍩", "🎸", "🎨", "🎲", "💎", "🌈", "⚡",
] as const;
export type Player = { displayName: string; avatar: string };
export type LeaderboardCredit = { player: Player; shareId: string };

export function parsePlayer(value: unknown): Player {
  if (!isRecord(value) || Object.keys(value).some(key => !["displayName", "avatar"].includes(key)) || typeof value.displayName !== "string" || typeof value.avatar !== "string") throw new Error("Choose a display name and emoji.");
  const displayName = value.displayName.normalize("NFKC").trim().replace(/\s+/gu, " ");
  if ([...displayName].length < 2 || [...displayName].length > 24 || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._'’-]*$/u.test(displayName)) throw new Error("Use 2–24 letters, numbers, spaces or simple punctuation for your name.");
  if (!(PLAYER_AVATARS as readonly string[]).includes(value.avatar)) throw new Error("Choose one of the emoji avatars.");
  return { displayName, avatar: value.avatar };
}

export function parseLeaderboardCredit(value: unknown): LeaderboardCredit {
  if (!isRecord(value) || typeof value.shareId !== "string" || !/^[a-f0-9]{32}$/.test(value.shareId)) throw new Error("Invalid leaderboard entry.");
  return { player: parsePlayer(value.player), shareId: value.shareId };
}
