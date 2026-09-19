import { readBody } from "@/lib/request-body";
import type Stripe from "stripe";
import { checkoutEnabled, fulfillPurchase, PACK, stripeClient } from "@/lib/payments";
import { isHosted, privateHeaders } from "@/lib/hosted";
export const runtime = "nodejs";
export const maxDuration = 30;
export async function POST(request: Request) {
  if (!isHosted() || !checkoutEnabled()) return new Response(null, { status: 503 });
  const stripe = stripeClient(); let event: Stripe.Event;
  try {
    const body = await readBody(request, 262144);
    event = stripe.webhooks.constructEvent(body, request.headers.get("stripe-signature") ?? "", process.env.STRIPE_WEBHOOK_SECRET!);
  } catch { return Response.json({ error: "Invalid webhook" }, { status: 400, headers: privateHeaders }); }
  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      if (event.data.object.metadata?.app === PACK.app) await fulfillPurchase(event.data.object.id, stripe);
    } else if (event.type === "charge.refunded" || event.type === "charge.dispute.created") {
      const charge = event.type === "charge.refunded" ? event.data.object : await stripe.charges.retrieve(typeof event.data.object.charge === "string" ? event.data.object.charge : event.data.object.charge.id);
      if (charge.metadata.app === PACK.app && (charge.refunded || charge.disputed)) {
        const intent = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
        if (!intent) throw new Error("Missing payment");
        const sessions = await stripe.checkout.sessions.list({ payment_intent: intent, limit: 2 });
        for (const session of sessions.data) await fulfillPurchase(session.id, stripe);
      }
    }
    return Response.json({ received: true }, { headers: privateHeaders });
  } catch { return Response.json({ error: "Credit update pending; retry delivery" }, { status: 503, headers: privateHeaders }); }
}
