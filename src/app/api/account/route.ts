import { localCheckoutEnabled } from "@/lib/local-checkout";
import { checkoutEnabled } from "@/lib/payments";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { apiFailure, assertOrigin, context, visitorContext, hashIdentity, isHosted, privateHeaders, readJson, rpc, service, throttle } from "@/lib/hosted";
import { isRecord } from "@/lib/crowd";
import { RunError } from "@/lib/run-store";

import { isOwner } from "@/lib/share-reports";

export const runtime = "nodejs";
export async function GET(request: Request) {
  if (!isHosted()) return Response.json({ enabled: false, user: null, localCheckout: localCheckoutEnabled(request) }, { headers: privateHeaders });
  try {
    const c = await context(request);
    return Response.json({ enabled: true, user: c.user ? { id: c.user.id, email: c.user.email, owner: isOwner(c.user.id) } : null, checkout: checkoutEnabled() }, { headers: privateHeaders });
  } catch (error) { return apiFailure(error); }
}
export async function POST(request: Request) {
  if (!isHosted()) return Response.json({ error: "Accounts are not connected here." }, { status: 503, headers: privateHeaders });
  try {
    assertOrigin(request);
    const input = await readJson(request, 2048);
    if (!isRecord(input)) throw new RunError("input", "Please enter your email address.", 400);
    // Sending a fresh code or signing out must also work with an expired session.
    const c = await visitorContext(request); const jar = await cookies();
    if (input.action === "signout") {
      const { error } = await c.auth.auth.signOut({ scope: "local" });
      if (error) throw error;
      jar.delete("reactions-attempt");
      // New visitor credential prevents another account on a shared browser
      // from claiming the first account's anonymous request ownership.
      jar.delete("reactions-visitor");
      return Response.json({ user: null }, { headers: privateHeaders });
    }
    if (input.action === "send") {
      const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RunError("input", "Please enter a valid email address.", 400);
      await throttle(`auth-cooldown:${c.visitor}`, 1, 60);
      await throttle(`auth-email-cooldown:${hashIdentity(email)}`, 1, 60);
      await throttle(`auth-email:${hashIdentity(email)}`, 5, 3600);
      await throttle(`auth-ip:${c.ip}`, 10, 3600);
      await throttle("auth-global", 50, 86400);
      const id = randomUUID();
      const { error: storeError } = await service().from("app_auth_attempts").insert({ id, email, visitor: c.visitor });
      if (storeError) throw storeError;
      const { error } = await c.auth.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
      if (error) throw new RunError("send", "The code couldn’t be sent. Please wait a minute and try again.", 503);
      jar.set("reactions-attempt", id, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 600 });
      const [name, domain] = email.split("@");
      return Response.json({ sent: true, destination: `${name[0]}${"•".repeat(Math.min(5, Math.max(2, name.length - 1)))}@${domain}`, cooldown: 60 }, { headers: privateHeaders });
    }
    if (input.action === "verify") {
      const id = jar.get("reactions-attempt")?.value;
      if (!id || !/^[0-9a-f-]{36}$/.test(id) || typeof input.code !== "string" || !/^\d{6}$/.test(input.code)) throw new RunError("code", "Enter the six-digit code from your email.", 400);
      await throttle(`auth-verify:${c.ip}`, 30, 3600);
      const email = await rpc<string | null>("app_auth_try", { p_id: id, p_visitor: c.visitor });
      if (!email) throw new RunError("code", "This code attempt has expired or reached its limit. Request a new code.", 400);
      const { data, error } = await c.auth.auth.verifyOtp({ email, token: input.code, type: "email" });
      if (error || !data.user?.email_confirmed_at) throw new RunError("code", "That code is incorrect or expired. Please check it and try again.", 400);
      const { error: usedError } = await service().from("app_auth_attempts").update({ used: true }).eq("id", id);
      if (usedError) throw usedError;
      try { await rpc("app_claim_visitor", { p_visitor: c.visitor, p_user: data.user.id }); }
      catch { await c.auth.auth.signOut({ scope: "local" }); throw new RunError("busy", "Let the current crowd finish, then request a new sign-in code.", 409); }
      jar.delete("reactions-attempt");
      return Response.json({ user: { id: data.user.id, email: data.user.email } }, { headers: privateHeaders });
    }
    throw new RunError("input", "Unknown account request.", 400);
  } catch (error) { return apiFailure(error); }
}
