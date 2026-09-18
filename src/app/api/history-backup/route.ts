import { backUpHistory } from "@/lib/desktop-backup";
import { parseHistory } from "@/lib/history";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  // This writes to the development Mac only, never to a deployed server.
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404, headers });
  const url = new URL(request.url);
  const host = request.headers.get("host") ?? url.host;
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) || request.headers.get("origin") !== `${url.protocol}//${host}`) {
    return Response.json({ error: "Please back up from the local app." }, { status: 403, headers });
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Expected history JSON." }, { status: 415, headers });
  }
  let entries;
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).length > 10_000_000) throw new Error("Too large");
    entries = parseHistory(body);
    if (!entries.length) return Response.json({ saved: 0 }, { headers });
  } catch {
    return Response.json({ error: "History could not be validated." }, { status: 400, headers });
  }
  try {
    return Response.json({ saved: await backUpHistory(entries) }, { headers });
  } catch {
    return Response.json({ error: "Desktop backup could not be updated. Existing backup was kept." }, { status: 500, headers });
  }
}
