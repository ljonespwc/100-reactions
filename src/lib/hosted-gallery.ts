import { apiFailure, assertOrigin, context, privateHeaders, readJson, rpc, throttle } from "./hosted";
import { isRecord } from "./crowd";
import { parseGallery } from "./gallery";
import { RunError } from "./run-store";

export async function hostedGallery(request: Request) {
  try {
    if (request.method === "POST") assertOrigin(request);
    const c = await context(request);
    const args = { p_ip: c.ip, p_user: c.user?.id ?? null };
    if (request.method === "GET") {
      return Response.json({ entries: parseGallery({ entries: await rpc("app_read_gallery", args) }) }, { headers: privateHeaders });
    }
    const input = await readJson(request, 1024);
    if (!isRecord(input) || Object.keys(input).length !== 2 || typeof input.entryId !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(input.entryId) || typeof input.actionId !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(input.actionId)) throw new RunError("clap", "Invalid clap.", 400);
    await throttle(`claps:${c.ip}`, 180, 60);
    const vote = await rpc("app_clap", { ...args, p_entry: input.entryId, p_action: input.actionId });
    if (!vote) throw new RunError("missing", "This crowd is no longer in the collection.", 404);
    const [entry] = parseGallery({ entries: [vote] });
    return Response.json({ ...entry, accepted: isRecord(vote) && vote.accepted === true }, { headers: privateHeaders });
  } catch (error) { return apiFailure(error); }
}
