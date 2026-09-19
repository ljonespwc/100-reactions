import assert from "node:assert/strict";
import test from "node:test";
import Stripe from "stripe";
import { validatePurchase } from "../src/lib/payments";
import { POST as webhook } from "../src/app/api/stripe/webhook/route";
const user = "00000000-0000-4000-8000-000000000001";
const session = {
  id: "cs_test_example", metadata: { app: "100-reactions", user_id: user, credits: "100" },
  client_reference_id: user, mode: "payment", status: "complete", payment_status: "paid", currency: "usd", amount_total: 1000,
  line_items: { has_more: false, data: [{ quantity: 1, price: { id: "price_pack" } }] },
  payment_intent: { id: "pi_example", status: "succeeded", currency: "usd", amount_received: 1000, latest_charge: { refunded: false, disputed: false } },
} as unknown as Stripe.Checkout.Session;
test("only the exact paid USD pack grants credit, including immutable account ownership", () => {
  assert.deepEqual(validatePurchase(session, "price_pack"), { checkout: session.id, user, intent: "pi_example", refunded: false });
  assert.equal(validatePurchase({ ...session, payment_status: "unpaid" }, "price_pack"), null);
  assert.equal(validatePurchase({ ...session, metadata: { app: "other-project" } }, "price_pack"), null);
  for (const change of [{ currency: "cad" }, { amount_total: 100 }, { client_reference_id: "other" }, { metadata: { ...session.metadata, credits: "1000" } }, { payment_intent: "pi_example" }]) {
    assert.throws(() => validatePurchase({ ...session, ...change } as Stripe.Checkout.Session, "price_pack"));
  }
  assert.throws(() => validatePurchase(session, "wrong_price"));
  const refunded = structuredClone(session); (refunded.payment_intent as Stripe.PaymentIntent).latest_charge = { refunded: true, disputed: false } as Stripe.Charge;
  assert.equal(validatePurchase(refunded, "price_pack")?.refunded, true);
});
test("webhooks reject forged signatures and oversized bodies; unrelated signed events are ignored", async () => {
  const keys = ["APP_BACKEND", "STRIPE_SECRET_KEY", "STRIPE_PRICE_ID", "STRIPE_WEBHOOK_SECRET"] as const;
  const previous = keys.map(k => process.env[k]);
  try {
    Object.assign(process.env, { APP_BACKEND: "supabase", STRIPE_SECRET_KEY: "sk_test_fixture", STRIPE_PRICE_ID: "price_pack", STRIPE_WEBHOOK_SECRET: "whsec_fixture" });
    const request = (body: string, signature = "forged") => new Request("https://example.com/api/stripe/webhook", { method: "POST", headers: { "stripe-signature": signature }, body });
    assert.equal((await webhook(request("{}"))).status, 400);
    assert.equal((await webhook(request("x".repeat(262145)))).status, 400);
    const payload = JSON.stringify({ id: "evt_fixture", type: "checkout.session.completed", data: { object: { metadata: { app: "another-project" } } } });
    const signature = new Stripe("sk_test_fixture").webhooks.generateTestHeaderString({ payload, secret: "whsec_fixture" });
    assert.equal((await webhook(request(payload, signature))).status, 200);
  } finally { keys.forEach((k, i) => { if (previous[i] === undefined) delete process.env[k]; else process.env[k] = previous[i]; }); }
});
