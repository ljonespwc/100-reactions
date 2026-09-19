import { apiFailure, assertOrigin, context, isHosted, privateHeaders, readJson, service, throttle } from "@/lib/hosted";
import { parseHistory } from "@/lib/history";
import { RunError } from "@/lib/run-store";

export const runtime = "nodejs";
export async function GET(request: Request) {
  if (!isHosted()) return new Response(null, { status: 404 });
  try {
    const c = await context(request);
    if (!c.user) throw new RunError("signin", "Sign in to see your account history.", 401);
    const { data, error } = await service().from("app_history").select("result,saved_at").eq("user_id", c.user.id).order("saved_at", { ascending: false }).limit(1000);
    if (error) throw error;
    return Response.json({ version: 1, entries: data.map(row => ({ ...row.result, savedAt: row.saved_at })) }, { headers: privateHeaders });
  } catch (error) { return apiFailure(error); }
}
export async function POST(request: Request) {
  if (!isHosted()) return new Response(null, { status: 404 });
  try {
    assertOrigin(request); const c = await context(request);
    if (!c.user) throw new RunError("signin", "Sign in to import your history.", 401);
    await throttle(`history-import:${c.user.id}`, 20, 3600);
    let entries;
    try { entries = parseHistory(JSON.stringify(await readJson(request, 1024 * 1024))); }
    catch (error) { if (error instanceof RunError) throw error; throw new RunError("history", "This history couldn’t be read. Your original data has been kept.", 400); }
    if (!entries.length || entries.length > 100) throw new RunError("history", "Import 1–100 saved crowds at a time.", 400);
    const { error } = await service().from("app_history").upsert(entries.map(({ savedAt, ...result }) => ({ user_id: c.user!.id, request_id: result.requestId, result, saved_at: savedAt })), { onConflict: "user_id,request_id", ignoreDuplicates: true });
    if (error) throw error;
    return Response.json({ imported: entries.length }, { headers: privateHeaders });
  } catch (error) { return apiFailure(error); }
}
