import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import ipaddr from "ipaddr.js";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { RunError } from "./run-store";

export const privateHeaders = { "Cache-Control": "private, no-store", Vary: "Cookie" };
export const isHosted = () => process.env.APP_BACKEND === "supabase";
function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}
export function service() {
  return createClient(required("SUPABASE_URL"), required("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
}
export async function authClient() {
  const jar = await cookies();
  return createServerClient(required("SUPABASE_URL"), required("SUPABASE_ANON_KEY"), {
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" },
    cookies: { getAll: () => jar.getAll(), setAll: (values) => { for (const { name, value, options } of values) jar.set(name, value, options); } },
  });
}
export function hashIdentity(value: string) {
  const secret = required("APP_SECRET");
  if (secret.length < 32) throw new Error("APP_SECRET is too short");
  return createHmac("sha256", secret).update(value).digest("hex");
}
export function normalizeIp(raw: string) {
  if (!ipaddr.isValid(raw)) throw new Error("Invalid client address");
  return ipaddr.process(raw).toString();
}
export function trustedIp(request: Request) {
  // Vercel overwrites its own header at the edge. Never trust arbitrary XFF.
  if (process.env.VERCEL === "1") return normalizeIp(request.headers.get("x-vercel-forwarded-for")?.trim() ?? "");
  const host = request.headers.get("host") ?? new URL(request.url).host;
  if (process.env.NODE_ENV === "development" && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return "127.0.0.1";
  throw new Error("No trusted proxy");
}
export function assertOrigin(request: Request) {
  const host = request.headers.get("host") ?? new URL(request.url).host;
  const expected = process.env.VERCEL === "1" ? `https://${host}` : `http://${host}`;
  const permitted = process.env.VERCEL === "1"
    ? [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL, "100reactions.com", "www.100reactions.com"].filter(Boolean).includes(host)
    : process.env.NODE_ENV === "development" && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  if (!permitted || request.headers.get("origin") !== expected) throw new RunError("origin", "Please submit from 100 Reactions.", 403);
}
export async function visitorId() {
  const jar = await cookies(); const stored = jar.get("reactions-visitor")?.value;
  if (stored) {
    const [id, signature] = stored.split(".");
    if (/^[a-f0-9-]{36}$/.test(id ?? "") && /^[a-f0-9]{64}$/.test(signature ?? "") &&
      timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(hashIdentity(`visitor:${id}`), "hex"))) return hashIdentity(`id:${id}`);
  }
  const id = randomUUID();
  jar.set("reactions-visitor", `${id}.${hashIdentity(`visitor:${id}`)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return hashIdentity(`id:${id}`);
}
export async function visitorContext(request: Request) {
  const ip = hashIdentity(`ip:${trustedIp(request)}`);
  const visitor = await visitorId();
  return { ip, visitor, auth: await authClient() };
}
export async function context(request: Request) {
  const c = await visitorContext(request);
  const { data, error } = await c.auth.auth.getUser();
  // A missing session is anonymous; transport/invalid-cookie errors must not
  // silently convert a signed-in request into a different quota identity.
  if (error && error.name !== "AuthSessionMissingError") throw new RunError("session", "Please sign in again to continue.", 401);
  return { ...c, user: data.user };
}
export async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await service().rpc(name, args);
  if (error) throw new Error("Storage is temporarily unavailable");
  return data as T;
}
export async function throttle(key: string, limit: number, seconds: number) {
  if (!await rpc<boolean>("app_throttle", { p_key: key, p_limit: limit, p_seconds: seconds })) throw new RunError("rate_limit", "Please wait a little before trying again.", 429);
}
export async function readJson(request: Request, maxBytes = 8192): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new RunError("content_type", "Expected JSON.", 415);
  if (Number(request.headers.get("content-length")) > maxBytes) throw new RunError("body_limit", "That request is too large.", 413);
  const reader = request.body?.getReader(); if (!reader) throw new RunError("input", "Missing request.", 400);
  let size = 0; const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    size += value.length; if (size > maxBytes) { void reader.cancel().catch(() => {}); throw new RunError("body_limit", "That request is too large.", 413); }
    chunks.push(value);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw new RunError("input", "Please send a valid request.", 400); }
}
export function apiFailure(error: unknown) {
  return Response.json({ error: error instanceof RunError ? error.message : "This service is temporarily unavailable. Please try again.", code: error instanceof RunError ? error.code : "unavailable" }, { status: error instanceof RunError ? error.status : 503, headers: privateHeaders });
}
