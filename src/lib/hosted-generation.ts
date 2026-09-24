import { parseSubmission, parseCrowdResult, type CrowdResult } from "./crowd";
import { evaluateCrowd, JevError } from "./jev";
import { assertOrigin, context, rpc, readJson, privateHeaders, apiFailure, throttle } from "./hosted";
import { RunError } from "./run-store";
import { FREE_RUNS, configuredDailyLimit, type Allowance } from "./run-policy";

import { moderateEvent } from "./moderation";

function dailyLimit() {
  return configuredDailyLimit(process.env.GENERATION_DAILY_LIMIT);
}
const errors: Record<string, [string, number]> = {
  free_limit: [`You’ve used your ${FREE_RUNS} free runs. Sign in to add more.`, 429],
  daily_limit: ["Today’s generation limit has been reached. Try again after midnight UTC.", 429],
  in_progress: ["A crowd is still reacting. Check again shortly.", 409],
  finished_failed: ["This request has finished without a result. A new attempt needs a new run.", 409],
  id_conflict: ["This request ID is already in use.", 409],
  paused: ["New reactions are paused. Saved crowds and sharing remain available.", 503],
};
export async function hostedAllowance(request: Request) {
  try {
    const c = await context(request);
    const a = await rpc<Allowance>("app_allowance", { p_ip: c.ip, p_user: c.user?.id ?? null, p_daily: dailyLimit() });
    return Response.json({ allowance: process.env.GENERATION_PAUSED === "true" ? { ...a, available: false, reason: "paused" } : a }, { headers: privateHeaders });
  } catch (error) { return apiFailure(error); }
}
export async function hostedReact(request: Request) {
  let reservation: { c: Awaited<ReturnType<typeof context>>; id: string } | undefined;
  try {
    assertOrigin(request);
    const c = await context(request);
    await throttle(`generate:${c.ip}`, 20, 60);
    let input: ReturnType<typeof parseSubmission>;
    try { input = parseSubmission(await readJson(request)); }
    catch (error) { if (error instanceof RunError) throw error; throw new RunError("input", error instanceof Error ? error.message : "Invalid event.", 400); }
    const args = { p_ip: c.ip, p_user: c.user?.id ?? null, p_daily: dailyLimit() };
    const r = await rpc<{ error?: string; charged?: boolean; result: CrowdResult | null; allowance: Allowance }>("app_reserve", {
      ...args, p_crowd_id: input.crowdId, p_crowd_version: input.crowdVersion, p_visitor: c.visitor, p_id: input.requestId, p_event: input.event, p_paused: process.env.GENERATION_PAUSED === "true",
    });
    if (r.error) {
      const [message, status] = errors[r.error] ?? ["This run is unavailable.", 503];
      throw new RunError(r.error, message + (r.error === "finished_failed" ? r.charged ? " It used one run because generation started." : " No run was used." : ""), status);
    }
    const historyScope = c.user ? "account" : "browser";
    if (r.result) return Response.json({ ...parseCrowdResult(r.result, input.requestId, input.event), allowance: r.allowance, historyScope }, { headers: privateHeaders });
    reservation = { c, id: input.requestId };
    await moderateEvent(input.event, { signal: request.signal });
    const evaluated = await evaluateCrowd(input.event, { crowd: input, apiKey: process.env.TYPESAFE_API_KEY ?? "", signal: request.signal, onProviderStart: async () => {
      if (!await rpc<boolean>("app_start", { p_id: input.requestId, p_visitor: c.visitor, p_user: c.user?.id ?? null, p_daily: dailyLimit() })) throw new Error("Reservation could not start");
    } });
    const result = parseCrowdResult({ ...input, reactions: evaluated.reactions }, input.requestId, input.event);
    await rpc("app_finish", { p_id: input.requestId, p_visitor: c.visitor, p_user: c.user?.id ?? null, p_result: result });
    reservation = undefined;
    return Response.json({ ...result, allowance: await rpc("app_allowance", args), historyScope }, { headers: privateHeaders });
  } catch (error) {
    if (reservation) {
      const { c, id } = reservation;
      try {
        const charged = await rpc<boolean>("app_finish", { p_id: id, p_visitor: c.visitor, p_user: c.user?.id ?? null, p_result: null });
        return Response.json({ code: error instanceof RunError ? error.code : "generation_failed", error: (error instanceof JevError || error instanceof RunError ? error.message : "The crowd couldn’t finish reacting.") + (charged ? " This used one run because generation started." : " No run was used."), allowance: await rpc("app_allowance", { p_ip: c.ip, p_user: c.user?.id ?? null, p_daily: dailyLimit() }) }, { status: error instanceof RunError ? error.status : 503, headers: privateHeaders });
      } catch { return Response.json({ code: "uncertain", error: "Check this request again to recover its result without starting another run." }, { status: 503, headers: privateHeaders }); }
    }
    return apiFailure(error);
  }
}
