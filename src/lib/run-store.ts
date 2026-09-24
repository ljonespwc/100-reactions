import { crowdIdentity, type CrowdIdentity } from "./crowd-catalog";
import { mkdir, readFile, writeFile, rename, unlink, rmdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { isRecord, parseCrowdResult, parseSubmission, type CrowdResult } from "./crowd";
import { FREE_RUNS, type Allowance } from "./run-policy";

export const RUNS_PATH = join(process.cwd(), ".local", "runs.json");
const LEASE_MS = 60_000; // Provider deadline is 15 seconds; never re-run an expired ID.
type Run = CrowdIdentity & { owner: string; requestId: string; event: string; createdAt: number; status: "reserved" | "running" | "complete" | "failed"; charged: boolean; unmetered?: boolean; result?: CrowdResult };
type Store = { version: 1; secret: string; runs: Run[] };
export class RunError extends Error {
  constructor(readonly code: string, message: string, readonly status = 429) { super(message); }
}

async function readStore(path: string): Promise<Store> {
  let value: unknown;
  try { value = JSON.parse(await readFile(path, "utf8")); }
  catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return { version: 1, secret: randomBytes(32).toString("hex"), runs: [] };
    throw error;
  }
  if (!isRecord(value) || value.version !== 1 || typeof value.secret !== "string" || !/^[a-f0-9]{64}$/.test(value.secret) || !Array.isArray(value.runs)) throw new Error("Invalid run storage.");
  const ids = new Set<string>();
  for (const run of value.runs) {
    if (!isRecord(run) || typeof run.owner !== "string" || !/^[a-f0-9]{64}$/.test(run.owner) || !Number.isSafeInteger(run.createdAt) || (run.createdAt as number) < 0 || typeof run.charged !== "boolean" || (run.unmetered !== undefined && typeof run.unmetered !== "boolean") || !["reserved", "running", "complete", "failed"].includes(String(run.status))) throw new Error("Invalid run storage.");
    const { requestId, event } = parseSubmission({ requestId: run.requestId, event: run.event });
    const key = `${run.owner}:${requestId}`;
    if (ids.has(key) || (run.status === "reserved" && run.charged) || (["running", "complete"].includes(String(run.status)) && !run.charged)) throw new Error("Invalid run storage.");
    ids.add(key);
    if (run.status === "complete") parseCrowdResult(run.result, requestId, event);
  }
  return value as Store;
}

// Same local, atomic file-and-lock pattern as the Gallery. No public deployment.
async function update<T>(path: string, change: (store: Store) => T): Promise<T> {
  await mkdir(dirname(path), { recursive: true });
  const lock = `${path}.lock`;
  let acquired = false;
  for (let i = 0; i < 60; i++) {
    try { await mkdir(lock); acquired = true; break; }
    catch (error) { if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error; }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  if (!acquired) throw new Error("Run storage is busy.");
  const temp = `${path}.${randomUUID()}.tmp`;
  try {
    const store = await readStore(path);
    const result = change(store);
    await writeFile(temp, JSON.stringify(store) + "\n", { mode: 0o600, flag: "wx" });
    await rename(temp, path);
    return result;
  } finally { await unlink(temp).catch(() => {}); await rmdir(lock); }
}

function owner(store: Store, identity: string) { return createHmac("sha256", store.secret).update(identity).digest("hex"); }
export async function completedRun(identity: string, requestId: string, path = RUNS_PATH): Promise<CrowdResult | null> {
  const store = await readStore(path);
  const run = store.runs.find(run => run.owner === owner(store, identity) && run.requestId === requestId && run.status === "complete");
  return run?.result ? parseCrowdResult(run.result, requestId, run.event) : null;
}
function expire(store: Store, now: number) {
  for (const run of store.runs) if (["reserved", "running"].includes(run.status) && now - run.createdAt >= LEASE_MS) run.status = "failed";
}
function counts(store: Store, identity: string, dailyLimit: number, now: number, localUnlimited = false): Allowance {
  const key = owner(store, identity);
  const counted = store.runs.filter((r) => !r.unmetered && (r.charged || r.status === "reserved"));
  const remaining = Math.max(0, FREE_RUNS - counted.filter((r) => r.owner === key).length);
  const day = new Date(now).toISOString().slice(0, 10);
  const daily = counted.filter((r) => new Date(r.createdAt).toISOString().slice(0, 10) === day).length;
  const reason = !localUnlimited && remaining === 0 ? "free_limit" : !localUnlimited && daily >= dailyLimit ? "daily_limit" : store.runs.some((r) => r.owner === key && ["reserved", "running"].includes(r.status)) ? "in_progress" : null;
  return { remaining, limit: FREE_RUNS, available: reason === null, reason, ...(localUnlimited ? { localUnlimited: true } : {}) };
}

export async function allowance(identity: string, dailyLimit: number, path = RUNS_PATH, now = Date.now(), localUnlimited = false) {
  return update(path, (store) => { expire(store, now); return counts(store, identity, dailyLimit, now, localUnlimited); });
}
export async function reserve(identity: string, submission: CrowdIdentity & { requestId: string; event: string }, dailyLimit: number, paused: boolean, path = RUNS_PATH, now = Date.now(), localUnlimited = false) {
  return update(path, (store) => {
    expire(store, now);
    const key = owner(store, identity);
    const previous = store.runs.find((r) => r.owner === key && r.requestId === submission.requestId);
    if (previous) {
      if (previous.event !== submission.event || JSON.stringify(crowdIdentity(previous)) !== JSON.stringify(crowdIdentity(submission))) throw new RunError("id_conflict", "That request ID belongs to another event.", 409);
      if (previous.status === "complete") return { result: previous.result!, allowance: counts(store, identity, dailyLimit, now, localUnlimited) };
      if (previous.status === "failed") throw new RunError("finished_failed", previous.charged ? "That run didn’t finish. It used one run because generation had started. A new attempt uses another run." : "That run stopped before generation. No run was used. You can start a new attempt.", 409);
      throw new RunError("in_progress", "This run is still finishing. Check again shortly; it won’t start another run.", 409);
    }
    if (paused) throw new RunError("paused", "New reactions are paused for now. Your saved crowds and sharing are still available.", 503);
    const available = counts(store, identity, dailyLimit, now, localUnlimited);
    if (available.reason === "free_limit") throw new RunError("free_limit", `You’ve used your ${FREE_RUNS} free runs.`);
    if (available.reason === "daily_limit") throw new RunError("daily_limit", "Today’s generation limit has been reached. Try again after midnight UTC.");
    if (available.reason === "in_progress") throw new RunError("busy", "Another crowd is reacting on this connection. Wait for it to finish.", 409);
    store.runs.push({ ...submission, owner: key, createdAt: now, status: "reserved", charged: false, ...(localUnlimited ? { unmetered: true } : {}) });
    return { result: null, allowance: counts(store, identity, dailyLimit, now, localUnlimited) };
  });
}
export async function startRun(identity: string, requestId: string, path = RUNS_PATH, now = Date.now()) {
  return update(path, (store) => {
    const run = store.runs.find((r) => r.owner === owner(store, identity) && r.requestId === requestId);
    if (!run || run.status !== "reserved" || now - run.createdAt >= LEASE_MS) throw new Error("Run reservation expired.");
    run.charged = true; run.status = "running";
  });
}
export async function finishRun(identity: string, requestId: string, result: CrowdResult | null, path = RUNS_PATH) {
  return update(path, (store) => {
    const run = store.runs.find((r) => r.owner === owner(store, identity) && r.requestId === requestId);
    if (!run || !["reserved", "running"].includes(run.status)) throw new Error("Unknown or finished run.");
    if (result) { if (!run.charged) throw new Error("Run not started."); if (JSON.stringify(crowdIdentity(run)) !== JSON.stringify(crowdIdentity(result))) throw new Error("Run crowd mismatch."); run.result = parseCrowdResult(result, run.requestId, run.event); }
    run.status = result ? "complete" : "failed";
    return run.charged;
  });
}
