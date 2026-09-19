import Stripe from "stripe";
import { isRecord } from "./crowd";
import { apiFailure, privateHeaders, readJson } from "./hosted";
import { PACK } from "./payments";
import { RunError } from "./run-store";

// Separate credential and endpoint: never fall back to the live Stripe key.
export function localCheckoutEnabled(request: Request, env: Record<string, string | undefined> = process.env) {
  const host = request.headers.get("host") ?? new URL(request.url).host;
  return env.NODE_ENV === "development" && !env.VERCEL && env.APP_BACKEND !== "supabase" &&
    /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) &&
    /^(sk|rk)_test_[A-Za-z0-9]+$/.test(env.STRIPE_TEST_SECRET_KEY ?? "");
}

type Config = { env?: Record<string, string | undefined>; stripe?: Pick<Stripe, "checkout"> };
export function localCheckoutHandlers(config: Config = {}) {
  const environment = () => config.env ?? process.env;
  function client() { return config.stripe ?? new Stripe(environment().STRIPE_TEST_SECRET_KEY!, { maxNetworkRetries: 1, timeout: 10000 }); }
  function guard(request: Request, write: boolean) {
    if (!localCheckoutEnabled(request, environment())) throw new RunError("not_found", "Local test checkout is unavailable.", 404);
    const host = request.headers.get("host") ?? new URL(request.url).host;
    const origin = `http://${host}`;
    if ((write || request.headers.has("origin")) && request.headers.get("origin") !== origin) throw new RunError("origin", "Open checkout from the local app.", 403);
    return origin;
  }
  return {
    async POST(request: Request) {
      try {
        const origin = guard(request, true);
        const body = await readJson(request, 1024);
        if (!isRecord(body) || Object.keys(body).length !== 1 || typeof body.requestId !== "string" || !/^[0-9a-f-]{36}$/.test(body.requestId)) throw new RunError("input", "Please try test checkout again.", 400);
        const session = await client().checkout.sessions.create({
          mode: "payment", payment_method_types: ["card"],
          line_items: [{ price_data: { currency: PACK.currency, unit_amount: PACK.amount, product_data: { name: "100 Reactions — 100 runs (local test)" } }, quantity: 1 }],
          metadata: { app: PACK.app, purpose: "local-test" }, client_reference_id: body.requestId,
          success_url: `${origin}/?checkout=test-success&session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${origin}/?checkout=test-cancelled`,
        }, { idempotencyKey: `local-test:${origin}:${body.requestId}` });
        if (session.livemode || !session.id.startsWith("cs_test_") || !session.url || new URL(session.url).origin !== "https://checkout.stripe.com") throw new Error("Expected a test checkout session");
        return Response.json({ url: session.url }, { headers: privateHeaders });
      } catch (error) { return apiFailure(error); }
    },
    async GET(request: Request) {
      try {
        guard(request, false);
        const id = new URL(request.url).searchParams.get("session_id");
        if (!id || !/^cs_test_[A-Za-z0-9]{10,200}$/.test(id)) throw new RunError("input", "This test checkout could not be found.", 400);
        const session = await client().checkout.sessions.retrieve(id);
        if (session.livemode || session.metadata?.app !== PACK.app || session.metadata?.purpose !== "local-test" || session.mode !== "payment" || session.amount_total !== PACK.amount || session.currency !== PACK.currency) throw new RunError("input", "This is not a local test checkout.", 400);
        // Only report sandbox completion. Never grant production credits or call its webhook.
        return Response.json({ state: session.status === "complete" && session.payment_status === "paid" ? "test_complete" : session.status === "expired" ? "expired" : "pending" }, { headers: privateHeaders });
      } catch (error) { return apiFailure(error); }
    },
  };
}
