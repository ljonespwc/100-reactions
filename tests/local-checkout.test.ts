import assert from "node:assert/strict";
import test from "node:test";
import Stripe from "stripe";
import { localCheckoutEnabled, localCheckoutHandlers } from "../src/lib/local-checkout";

const env = { NODE_ENV: "development", STRIPE_TEST_SECRET_KEY: "rk_test_fixture" };
const id = "cs_test_example123456789";
const base = { id, livemode: false, mode: "payment", status: "complete", payment_status: "paid", amount_total: 1000, currency: "usd", metadata: { app: "100-reactions", purpose: "local-test" }, url: `https://checkout.stripe.com/c/pay/${id}` };
const requestId = "00000000-0000-4000-8000-000000000001";
const request = (body: unknown = { requestId }) => new Request("http://127.0.0.1:3100/api/dev/checkout", { method: "POST", headers: { origin: "http://127.0.0.1:3100", "content-type": "application/json" }, body: JSON.stringify(body) });
const read = (session = id) => new Request(`http://127.0.0.1:3100/api/dev/checkout?session_id=${session}`);

test("sandbox checkout refuses production, hosted mode, live/missing keys and foreign origins before Stripe", async () => {
  let calls = 0;
  const stripe = { checkout: { sessions: { create: async () => { calls++; return base; } } } } as unknown as Stripe;
  assert.equal(localCheckoutEnabled(request(), env), true);
  for (const changed of [{ NODE_ENV: "production" }, { VERCEL: "1" }, { APP_BACKEND: "supabase" }, { STRIPE_TEST_SECRET_KEY: "sk_live_invalid" }, { STRIPE_TEST_SECRET_KEY: "" }]) {
    const handlers = localCheckoutHandlers({ env: { ...env, ...changed }, stripe });
    assert.equal((await handlers.POST(request())).status, 404);
    assert.equal((await handlers.GET(read())).status, 404);
  }
  const handlers = localCheckoutHandlers({ env, stripe });
  const foreign = request(); foreign.headers.set("origin", "https://evil.example");
  assert.equal((await handlers.POST(foreign)).status, 403);
  const host = request(); host.headers.set("host", "100reactions.com");
  assert.equal((await handlers.POST(host)).status, 404);
  assert.equal((await handlers.POST(request({ requestId, price: 1 }))).status, 400);
  assert.equal((await handlers.POST(request({ requestId, excess: "x".repeat(2000) }))).status, 413);
  assert.equal(calls, 0);
});

test("sandbox uses fixed USD pack, loopback returns and stable idempotency; success comes from Stripe", async () => {
  let created: Stripe.Checkout.SessionCreateParams | undefined;
  const keys: string[] = [];
  let session = { ...base };
  const stripe = { checkout: { sessions: {
    create: async (params: Stripe.Checkout.SessionCreateParams, options: Stripe.RequestOptions) => { created = params; keys.push(options.idempotencyKey!); return session; },
    retrieve: async () => session,
  } } } as unknown as Stripe;
  const handlers = localCheckoutHandlers({ env, stripe });
  assert.equal((await handlers.POST(request())).status, 200);
  assert.equal((await handlers.POST(request())).status, 200);
  assert.equal(keys[0], keys[1]);
  assert.equal(created?.line_items?.[0].price_data?.unit_amount, 1000);
  assert.equal(created?.line_items?.[0].price_data?.currency, "usd");
  assert.equal(created?.success_url, "http://127.0.0.1:3100/?checkout=test-success&session_id={CHECKOUT_SESSION_ID}");
  assert.equal((await (await handlers.GET(read())).json()).state, "test_complete");
  session = { ...base, status: "open", payment_status: "unpaid" };
  assert.equal((await (await handlers.GET(read())).json()).state, "pending");
  session = { ...base, status: "expired", payment_status: "unpaid" };
  assert.equal((await (await handlers.GET(read())).json()).state, "expired");
  session = { ...base, livemode: true };
  assert.equal((await handlers.POST(request())).status, 503);
  assert.equal((await handlers.GET(read())).status, 400);
  session = { ...base, metadata: { app: "another-app", purpose: "local-test" } };
  assert.equal((await handlers.GET(read())).status, 400);
  assert.equal((await handlers.GET(read("cs_live_example123456789"))).status, 400);
});
