import { apiFailure, assertOrigin, context, isHosted, privateHeaders, readJson, throttle } from "@/lib/hosted";
import { parseShareResult } from "@/lib/share-preview";
import { isRecord } from "@/lib/crowd";
import { normalizePreviewPng } from "@/lib/share-png";
import { saveSharedCrowd } from "@/lib/share-store";
import { RunError } from "@/lib/run-store";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    assertOrigin(request);
    const input = await readJson(request, 450 * 1024);
    let result;
    try {
      if (!isRecord(input) || Object.keys(input).some(key => !["result", "previewPng"].includes(key))) throw new Error("Invalid share");
      result = parseShareResult(input.result);
    }
    catch { throw new RunError("share", "Choose a complete saved crowd to share.", 400); }
    let owner = "local";
    if (isHosted()) {
      const c = await context(request);
      await throttle(`share-ip:${c.ip}`, 30, 3600);
      if (c.user) await throttle(`share-user:${c.user.id}`, 30, 3600);
      await throttle("share-global", 20000, 86400);
      owner = c.user?.id ?? c.visitor;
    } else if (process.env.NODE_ENV !== "development") throw new Error("Local sharing is unavailable.");
    let previewPng;
    try { previewPng = await normalizePreviewPng(input.previewPng); }
    catch { throw new RunError("share", "The preview image is invalid. Please reopen sharing and try again.", 400); }
    const id = await saveSharedCrowd(result, owner, previewPng);
    const origin = isHosted() ? "https://100reactions.com" : request.headers.get("origin")!;
    return Response.json({ url: `${origin}/s/${id}`, localOnly: !isHosted() }, { headers: privateHeaders });
  } catch (error) { return apiFailure(error); }
}
