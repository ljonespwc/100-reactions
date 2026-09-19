// Explicit integration check against the linked Supabase project; no emails or Jev calls.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import people from "../src/data/people.json";

const base = process.env.CHECK_HOSTED_URL ?? "http://127.0.0.1:3101";
if (base !== "http://127.0.0.1:3101" && base !== "https://100reactions.com" && !/^https:\/\/100-reactions-[a-z0-9]+-lances-projects-6d1c03d4\.vercel\.app$/.test(base)) throw new Error("Unexpected test destination");
const prefix = `check-${randomUUID()}`;
const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
const users: string[] = [];
type Jar = Map<string, string>;
async function session(email: string): Promise<Jar> {
  const { data, error } = await db.auth.admin.generateLink({ type: "magiclink", email });
  if (error || !data.user || !data.properties) throw new Error("Test identity creation failed");
  if (!users.includes(data.user.id)) users.push(data.user.id);
  const jar: Jar = new Map();
  const client = createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: values => { for (const v of values) jar.set(v.name, v.value); } },
  });
  const verified = await client.auth.verifyOtp({ token_hash: data.properties.hashed_token, type: data.properties.verification_type });
  if (verified.error) throw new Error("Test identity verification failed");
  return jar;
}
async function request(path: string, jar: Jar, body?: unknown) {
  const headers: Record<string, string> = { Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "), Origin: base, "Content-Type": "application/json" };
  if (process.env.VERCEL_AUTOMATION_BYPASS_SECRET) headers["x-vercel-protection-bypass"] = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  const response = await fetch(base + path, { method: body ? "POST" : "GET", headers, body: body ? JSON.stringify(body) : undefined });
  for (const cookie of response.headers.getSetCookie()) {
    const pair = cookie.split(";")[0]; const i = pair.indexOf("=");
    if (/max-age=0/i.test(cookie)) jar.delete(pair.slice(0, i)); else jar.set(pair.slice(0, i), pair.slice(i + 1));
  }
  return { status: response.status, body: await response.json() };
}
async function rpc(name: string, args: Record<string, unknown>) {
  const { data, error } = await db.rpc(name, args); if (error) throw new Error(`Test RPC failed: ${name}`); return data;
}
async function main() {
  const a = await session(`${prefix}-a@example.com`), b = await session(`${prefix}-b@example.com`);
  const saved = { requestId: prefix, event: "Hosted isolation test fixture", savedAt: new Date().toISOString(), reactions: people.map(p => ({ personId: p.id, reactionId: "happy" })) };
  assert.equal((await request("/api/history", a, { version: 1, entries: [saved] })).status, 200);
  assert.equal((await request("/api/history", a)).body.entries[0].requestId, prefix);
  assert.equal((await request("/api/history", b)).body.entries.length, 0);
  assert.equal((await request("/api/history", new Map())).status, 401);
  const secondBrowser = await session(`${prefix}-a@example.com`);
  assert.equal((await request("/api/history", secondBrowser)).body.entries[0].requestId, prefix);
  assert.equal((await request("/api/account", a, { action: "signout" })).status, 200);
  assert.equal((await request("/api/history", a)).status, 401);
  assert.equal((await request("/api/history", secondBrowser)).body.entries[0].requestId, prefix);
  console.log("PASS: real account sessions, private history/import, independent session restore, and local sign-out isolation");
  const args = { p_ip: prefix, p_visitor: prefix, p_user: null, p_event: "Concurrent fixture", p_daily: 100, p_paused: false };
  const results = await Promise.all(Array.from({ length: 8 }, (_, i) => rpc("app_reserve", { ...args, p_id: `${prefix}-${i}` })));
  assert.equal(results.filter(r => !r.error).length, 1);
  const accepted = results.findIndex(r => !r.error);
  const starts = await Promise.all(Array.from({ length: 8 }, () => rpc("app_start", { p_id: `${prefix}-${accepted}`, p_visitor: prefix, p_user: null, p_daily: 100 })));
  assert.equal(starts.filter(Boolean).length, 1);
  await rpc("app_finish", { p_id: `${prefix}-${accepted}`, p_visitor: prefix, p_user: null, p_result: null });
  for (let i = 8; i < 10; i++) {
    assert.equal((await rpc("app_reserve", { ...args, p_id: `${prefix}-${i}` })).error, undefined);
    assert.equal(await rpc("app_start", { p_id: `${prefix}-${i}`, p_visitor: prefix, p_user: null, p_daily: 100 }), true);
    await rpc("app_finish", { p_id: `${prefix}-${i}`, p_visitor: prefix, p_user: null, p_result: null });
  }
  const blocked = await Promise.all(Array.from({ length: 5 }, (_, i) => rpc("app_reserve", { ...args, p_id: `${prefix}-blocked-${i}` })));
  assert.ok(blocked.every(r => r.error === "free_limit"));
  console.log("PASS: concurrent reservations, exactly-once provider-start accounting, and persistent three-run ceiling");
}
main().catch((error) => { console.error("Hosted integration check failed:", error instanceof Error ? error.message : "unknown"); process.exitCode = 1; }).finally(async () => {
  const removed = await db.from("app_runs").delete().like("request_id", `${prefix}%`);
  if (removed.error) { console.error("Fixture run cleanup failed"); process.exitCode = 1; }
  for (const id of users) { const { error } = await db.auth.admin.deleteUser(id); if (error) { console.error("Fixture account cleanup failed"); process.exitCode = 1; } }
});
