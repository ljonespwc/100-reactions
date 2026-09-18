import { parseCrowdResult, parseSubmission } from "@/lib/crowd";
import { evaluateCrowd, JevError } from "@/lib/jev";

export const runtime = "nodejs";
export const maxDuration = 20;

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const origin = request.headers.get("origin");
  const requestUrl = new URL(request.url);
  // Next's internal URL may use localhost even when the browser uses 127.0.0.1.
  const expectedOrigin = `${requestUrl.protocol}//${request.headers.get("host") ?? requestUrl.host}`;
  if (origin && origin !== expectedOrigin) {
    return Response.json({ error: "Please submit from this page." }, { status: 403, headers });
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Expected a JSON event." }, { status: 415, headers });
  }
  let submission: ReturnType<typeof parseSubmission>;
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).length > 16_384) throw new Error("That event is too long.");
    submission = parseSubmission(JSON.parse(body));
  } catch (error) {
    return Response.json({ error: error instanceof SyntaxError ? "Please send a valid event." :
      error instanceof Error ? error.message : "Please send a valid event." }, { status: 400, headers });
  }
  try {
    const result = await evaluateCrowd(submission.event, {
      apiKey: process.env.TYPESAFE_API_KEY ?? "", signal: request.signal,
    });
    const crowd = parseCrowdResult({ ...submission, reactions: result.reactions }, submission.requestId, submission.event);
    return Response.json(crowd, { headers });
  } catch (error) {
    return Response.json({ requestId: submission.requestId,
      error: error instanceof JevError ? error.message : "The crowd couldn't finish reacting. Please try again.",
    }, { status: error instanceof JevError ? error.status : 502, headers });
  }
}
