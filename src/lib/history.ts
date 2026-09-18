import { isRecord, parseCrowdResult, parseSubmission, type CrowdResult } from "./crowd";

export const HISTORY_KEY = "100-reactions:history:v1";
export type SavedCrowd = CrowdResult & { savedAt: string };

// Validate persisted data just as strictly as a fresh provider response.
export function parseHistory(raw: string | null): SavedCrowd[] {
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (!isRecord(data) || data.version !== 1 || !Array.isArray(data.entries)) {
    throw new Error("Unsupported history format.");
  }
  return data.entries.map((entry: unknown) => {
    if (!isRecord(entry) || typeof entry.savedAt !== "string" || !Number.isFinite(Date.parse(entry.savedAt))) {
      throw new Error("Invalid saved crowd.");
    }
    const { requestId, event } = parseSubmission(entry);
    return { ...parseCrowdResult(entry, requestId, event), savedAt: entry.savedAt };
  });
}

export function mergeHistory(...groups: SavedCrowd[][]): SavedCrowd[] {
  const entries = new Map<string, SavedCrowd>();
  for (const group of groups) {
    for (const entry of group) if (!entries.has(entry.requestId)) entries.set(entry.requestId, entry);
  }
  return [...entries.values()].sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt));
}

export function persistHistory(storage: Pick<Storage, "getItem" | "setItem">, entries: SavedCrowd[]): SavedCrowd[] {
  // Read before writing so another tab's saved crowds are retained. If storage
  // is full or unreadable, leave the existing data intact and let the UI explain.
  const merged = mergeHistory(entries, parseHistory(storage.getItem(HISTORY_KEY)));
  storage.setItem(HISTORY_KEY, JSON.stringify({ version: 1, entries: merged }));
  return merged;
}
