import { parseCrowdResult, parseSubmission } from "./crowd";
import { evaluateCrowd, JevError } from "./jev";
import { allowance, reserve, startRun, finishRun, RunError, RUNS_PATH } from "./run-store";
import { configuredDailyLimit } from "./run-policy";

import { moderateEvent } from "./moderation";

const headers = { "Cache-Control": "no-store" };
const identity = "local-loopback";
type Config = { localUnlimited?: () => boolean; moderate?: typeof moderateEvent; path?: string; environment?: () => string | undefined; apiKey?: () => string; paused?: () => boolean; dailyLimit?: () => number; evaluate?: typeof evaluateCrowd };
function guard(request: Request, environment: string | undefined, write: boolean) {
  // This local ledger cannot protect a multi-instance deployment. Fail closed.
  if (environment !== "development") return Response.json({ code: "unavailable", error: "Generation is unavailable until the hosted safeguards are connected." }, { status: 503, headers });
  const url = new URL(request.url), host = request.headers.get("host") ?? url.host;
  const origin = request.headers.get("origin");
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) || ((write || origin) && origin !== `${url.protocol}//${host}`)) return Response.json({ error: "Please submit from the local app." }, { status: 403, headers });
}
async function readSubmission(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Please send an event.");
  const chunks: Uint8Array[] = []; let size = 0;
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    size += value.byteLength;
    if (size > 8192) { await reader.cancel(); throw new RunError("body_limit", "That request is too large. Events can contain up to 500 characters.", 413); }
    chunks.push(value);
  }
  return parseSubmission(JSON.parse(Buffer.concat(chunks).toString("utf8")));
}

export function localUnlimitedAllowed(env: Record<string, string | undefined>) {
  return env.LOCAL_UNLIMITED_RUNS === "true" && env.NODE_ENV === "development" && !env.VERCEL && env.APP_BACKEND !== "supabase";
}

// Route tests use temporary files and mocked Jev, never the owner's allowance.
export function createGenerationHandlers(config: Config = {}) {
  const path = config.path ?? RUNS_PATH;
  const environment = config.environment ?? (() => process.env.NODE_ENV);
  const apiKey = config.apiKey ?? (() => process.env.TYPESAFE_API_KEY ?? "");
  const paused = config.paused ?? (() => process.env.GENERATION_PAUSED === "true");
  const dailyLimit = config.dailyLimit ?? (() => configuredDailyLimit(process.env.GENERATION_DAILY_LIMIT));
  const evaluate = config.evaluate ?? evaluateCrowd;
  // Server-only opt-in. Hosted and production routes can never use this bypass.
  const unlimited = () => localUnlimitedAllowed({ ...process.env, NODE_ENV: environment(), LOCAL_UNLIMITED_RUNS: (config.localUnlimited?.() ?? process.env.LOCAL_UNLIMITED_RUNS === "true") ? "true" : "false" });
  async function status(request: Request) {
    const blocked = guard(request, environment(), false); if (blocked) return blocked;
    try {
      const a = await allowance(identity, dailyLimit(), path, Date.now(), unlimited());
      return Response.json({ allowance: paused() ? { ...a, available: false, reason: "paused" } : a }, { headers });
    } catch { return Response.json({ error: "Run limits couldn’t be checked. Generation is unavailable for now." }, { status: 503, headers }); }
  }
  async function POST(request: Request) {
    const blocked = guard(request, environment(), true); if (blocked) return blocked;
    if (!request.headers.get("content-type")?.startsWith("application/json")) return Response.json({ error: "Expected a JSON event." }, { status: 415, headers });
    let submission: ReturnType<typeof parseSubmission>;
    try { submission = await readSubmission(request); }
    catch (error) { return Response.json({ error: error instanceof SyntaxError ? "Please send a valid event." : error instanceof Error ? error.message : "Please send a valid event." }, { status: error instanceof RunError ? error.status : 400, headers }); }
    let reserved = false;
    try {
      const limit = dailyLimit();
      const reservation = await reserve(identity, submission, limit, paused(), path, Date.now(), unlimited());
      if (reservation.result) return Response.json({ ...reservation.result, allowance: reservation.allowance }, { headers });
      reserved = true;
      await (config.moderate ?? moderateEvent)(submission.event, { signal: request.signal });
      const result = await evaluate(submission.event, { apiKey: apiKey(), signal: request.signal, onProviderStart: () => startRun(identity, submission.requestId, path) });
      const crowd = parseCrowdResult({ ...submission, reactions: result.reactions }, submission.requestId, submission.event);
      await finishRun(identity, submission.requestId, crowd, path);
      reserved = false;
      return Response.json({ ...crowd, allowance: await allowance(identity, limit, path, Date.now(), unlimited()) }, { headers });
    } catch (error) {
      let charged: boolean | undefined;
      if (reserved) {
        try { charged = await finishRun(identity, submission.requestId, null, path); }
        catch { return Response.json({ requestId: submission.requestId, code: "uncertain", error: "The run’s status couldn’t be confirmed. Check this request again before starting another." }, { status: 503, headers }); }
      }
      let a;
      try { a = await allowance(identity, dailyLimit(), path, Date.now(), unlimited()); } catch { /* Fail closed if the ledger cannot be read. */ }
      const message = error instanceof RunError || error instanceof JevError ? error.message : "Run limits couldn’t be checked. No new generation can start for now.";
      return Response.json({ requestId: submission.requestId, code: error instanceof RunError ? error.code : reserved ? "generation_failed" : "unavailable", error: message + (charged === true && !unlimited() ? " This used one run because generation had started." : charged === false ? " No run was used." : ""), allowance: a }, { status: error instanceof RunError || error instanceof JevError ? error.status : 503, headers });
    }
  }
  return { POST, status };
}
export const generationHandlers = createGenerationHandlers();
