import { apiFailure, assertOrigin, context, isHosted, privateHeaders, readJson, service, throttle } from "@/lib/hosted";
import { isRecord } from "@/lib/crowd";
import { checkoutEnabled, PACK, stripeClient } from "@/lib/payments";
import { RunError } from "@/lib/run-store";
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    if (!isHosted() || !checkoutEnabled()) throw new RunError("checkout", "Checkout is coming soon.", 503);
    assertOrigin(request); const c = await context(request);
    if (!c.user?.email_confirmed_at) throw new RunError("signin", "Sign in before adding runs.", 401);
    const body = await readJson(request, 1024);
    if (!isRecord(body) || Object.keys(body).length !== 1 || typeof body.requestId !== "string" || !/^[0-9a-f-]{36}$/.test(body.requestId)) throw new RunError("input", "Please try checkout again.", 400);
    await throttle(`checkout:${c.user.id}`, 10, 3600);
    const stripe = stripeClient(); const price = await stripe.prices.retrieve(process.env.STRIPE_PRICE_ID!);
    if (!price.active || price.type !== "one_time" || price.currency !== PACK.currency || price.unit_amount !== PACK.amount) throw new Error("Invalid pack configuration");
    const origin = request.headers.get("origin")!; // assertOrigin already verified this host.
    const metadata = { app: PACK.app, user_id: c.user.id, credits: String(PACK.credits) };
    const session = await stripe.checkout.sessions.create({
      mode: "payment", line_items: [{ price: price.id, quantity: 1 }], payment_method_types: ["card"],
      client_reference_id: c.user.id, customer_email: c.user.email, metadata,
      payment_intent_data: { metadata },
      success_url: `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?checkout=cancelled`,
    }, { idempotencyKey: `100-reactions:${c.user.id}:${body.requestId}` });
    return Response.json({ url: session.url }, { headers: privateHeaders });
  } catch (error) { return apiFailure(error); }
}
export async function GET(request: Request) {
  try {
    if (!isHosted() || !checkoutEnabled()) throw new RunError("checkout", "Checkout is unavailable.", 503);
    const c = await context(request); if (!c.user) throw new RunError("signin", "Sign in to check your purchase.", 401);
    await throttle(`checkout-status:${c.user.id}`, 120, 3600);
    const id = new URL(request.url).searchParams.get("session_id");
    if (!id || !/^cs_(test_|live_)?[A-Za-z0-9]{10,200}$/.test(id)) throw new RunError("input", "This checkout could not be found.", 400);
    const { data, error } = await service().from("app_credit_grants").select("refunded").eq("checkout_id", id).eq("user_id", c.user.id).maybeSingle();
    if (error) throw error;
    // Only the signed Stripe webhook grants credit. A redirect is never proof of payment.
    return Response.json({ state: data ? data.refunded ? "revoked" : "credited" : "pending" }, { headers: privateHeaders });
  } catch (error) { return apiFailure(error); }
}
