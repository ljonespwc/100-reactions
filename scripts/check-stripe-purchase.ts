// Explicit, test-mode-only acceptance after completing Checkout with a test card.
// Replays its signed event and fully refunds that single test purchase.
import assert from "node:assert/strict";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

async function main() {
  const id = process.argv[2];
  if (!id?.startsWith("cs_test_") || !process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")) throw new Error("Requires a test Checkout ID and test API key");
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const session = await stripe.checkout.sessions.retrieve(id);
  assert.equal(session.livemode, false); assert.equal(session.metadata?.app, "100-reactions");
  assert.equal(session.payment_status, "paid"); assert.equal(session.amount_total, 1000); assert.equal(session.currency, "usd");
  const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  async function grant() {
    const { data, error } = await db.from("app_credit_grants").select("credits,refunded").eq("checkout_id", id).eq("user_id", session.client_reference_id!);
    if (error) throw new Error("Credit lookup failed");
    assert.equal(data.length, 1); assert.equal(data[0].credits, 100); return data[0];
  }
  const events = await stripe.events.list({ type: "checkout.session.completed", limit: 20 });
  const event = events.data.find(e => (e.data.object as Stripe.Checkout.Session).id === id);
  assert.ok(event, "Recent completed test Checkout event required");
  async function replay() {
    const payload = JSON.stringify(event);
    const signature = stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET! });
    const response = await fetch("http://127.0.0.1:3101/api/stripe/webhook", { method: "POST", headers: { "stripe-signature": signature }, body: payload });
    assert.equal(response.status, 200);
  }
  assert.equal((await grant()).refunded, false);
  await replay(); await replay();
  assert.equal((await grant()).refunded, false);
  console.log("PASS: actual test Checkout, signed HTTP fulfillment and duplicate deliveries retain exactly one 100-run grant");
  const intent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent!.id;
  await stripe.refunds.create({ payment_intent: intent }, { idempotencyKey: `acceptance-refund:${id}` });
  // The running Stripe CLI forwards the real charge.refunded notification.
  for (let i = 0; i < 20 && !(await grant()).refunded; i++) await new Promise(resolve => setTimeout(resolve, 500));
  assert.equal((await grant()).refunded, true);
  await replay(); assert.equal((await grant()).refunded, true);
  console.log("PASS: actual test refund revokes the pack; a late completed event cannot restore it");
}
main().catch(() => { console.error("Stripe acceptance failed; inspect test-mode provider state and retry the specific check."); process.exitCode = 1; });
