import type { SupabaseClient } from "@supabase/supabase-js";
import { RunError } from "./run-store";

export const HISTORY_PAGE_SIZE = 50;
type Cursor = { savedAt: string; requestId: string };

export function decodeHistoryCursor(raw: string | null): Cursor | null {
  if (raw === null) return null;
  try {
    if (raw.length > 512 || !/^[a-zA-Z0-9_-]+$/.test(raw)) throw new Error();
    const cursor = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    // Preserve PostgreSQL microseconds; Date.toISOString would truncate them.
    if (typeof cursor.savedAt !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|[+-]\d\d:\d\d)$/.test(cursor.savedAt) || !Number.isFinite(Date.parse(cursor.savedAt)) ||
        typeof cursor.requestId !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(cursor.requestId)) throw new Error();
    return { savedAt: cursor.savedAt, requestId: cursor.requestId };
  } catch { throw new RunError("cursor", "This history page couldn’t be read. Reopen History to try again.", 400); }
}

export async function readHistoryPage(db: SupabaseClient, userId: string, rawCursor: string | null) {
  const cursor = decodeHistoryCursor(rawCursor);
  let query = db.from("app_history").select("request_id,result,saved_at").eq("user_id", userId)
    .order("saved_at", { ascending: false }).order("request_id", { ascending: false }).limit(HISTORY_PAGE_SIZE + 1);
  if (cursor) {
    query = query.or(`saved_at.lt.${cursor.savedAt},and(saved_at.eq.${cursor.savedAt},request_id.lt.${cursor.requestId})`);
  }
  const { data, error } = await query;
  if (error) throw error;
  const rows = data.slice(0, HISTORY_PAGE_SIZE);
  const last = rows.at(-1);
  const nextCursor = data.length > HISTORY_PAGE_SIZE && last
    ? Buffer.from(JSON.stringify({ savedAt: last.saved_at, requestId: last.request_id })).toString("base64url") : null;
  return { version: 1, entries: rows.map(row => ({ ...row.result, savedAt: row.saved_at })), nextCursor };
}
