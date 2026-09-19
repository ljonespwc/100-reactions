import { isRecord, parseCrowdResult, parseSavedEvent, type CrowdResult } from "./crowd";

export const CLAP_LIMIT = 50;
export type GalleryEntry = { id: string; publishedAt: string; result: CrowdResult; claps: number; yourClaps: number };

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
    return { id: entry.id, publishedAt: entry.publishedAt, result: parseCrowdResult(entry.result, requestId, event), claps: entry.claps as number, yourClaps: entry.yourClaps as number };
  });
}

export function rankGallery(entries: GalleryEntry[]) {
  return [...entries].sort((a, b) => b.claps - a.claps || a.publishedAt.localeCompare(b.publishedAt) || a.id.localeCompare(b.id)).slice(0, 20);
}
