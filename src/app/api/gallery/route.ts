import { giveClap, readGallery } from "@/lib/gallery-store";
import { isRecord } from "@/lib/crowd";
import { isHosted } from "@/lib/hosted";
import { hostedGallery } from "@/lib/hosted-gallery";

export const runtime = "nodejs";
const headers = { "Cache-Control": "no-store" };
// Development binds to loopback only. All local browsers share one allowance.
// Never infer public visitor IPs from spoofable headers or deploy this file store.
const identity = "local-loopback";
function guard(request: Request, write = false) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404, headers });
  const url = new URL(request.url);
  const host = request.headers.get("host") ?? url.host;
  const origin = request.headers.get("origin");
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) || ((write || origin) && origin !== `${url.protocol}//${host}`)) return Response.json({ error: "Open the collection from the local app." }, { status: 403, headers });
}

export async function GET(request: Request) {
  if (isHosted()) return hostedGallery(request);
  const blocked = guard(request); if (blocked) return blocked;
  try { return Response.json({ entries: await readGallery(identity) }, { headers }); }
  catch { return Response.json({ error: "The collection couldn't be loaded. Your saved data has been kept." }, { status: 503, headers }); }
}

export async function POST(request: Request) {
  if (isHosted()) return hostedGallery(request);
  const blocked = guard(request, true); if (blocked) return blocked;
  if (!request.headers.get("content-type")?.startsWith("application/json")) return Response.json({ error: "Expected JSON." }, { status: 415, headers });
  let data: unknown;
  try {
    const reader = request.body?.getReader(); if (!reader) throw new Error("Missing body");
    const chunks: Uint8Array[] = []; let size = 0;
    while (true) {
      const { value, done } = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > 1024) { await reader.cancel(); throw new Error("Too large"); }
      chunks.push(value);
    }
    data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!isRecord(data) || Object.keys(data).length !== 2 || typeof data.entryId !== "string" || typeof data.actionId !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(data.entryId) || !/^[a-zA-Z0-9-]{1,80}$/.test(data.actionId)) throw new Error("Invalid clap");
  } catch { return Response.json({ error: "That clap couldn't be read." }, { status: 400, headers }); }
  try {
    const vote = await giveClap((data as { entryId: string }).entryId, (data as { actionId: string }).actionId, identity);
    if (!vote) return Response.json({ error: "This crowd is no longer in the collection." }, { status: 404, headers });
    return Response.json(vote, { headers });
  } catch { return Response.json({ error: "Claps couldn't be saved. Please try again." }, { status: 503, headers }); }
}
