import Stripe from "stripe";
import { rpc } from "./hosted";

export const PACK = { credits: 100, amount: 1000, currency: "usd", app: "100-reactions" } as const;
export const checkoutEnabled = () => !!(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID && process.env.STRIPE_WEBHOOK_SECRET);
export function stripeClient() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Checkout is unavailable");
  return new Stripe(process.env.STRIPE_SECRET_KEY, { maxNetworkRetries: 2, timeout: 10000 });
}
export function validatePurchase(session: Stripe.Checkout.Session, price: string) {
  if (session.metadata?.app !== PACK.app) return null;
  const user = session.client_reference_id;
  const lines = session.line_items;
  if (session.mode !== "payment" || session.status !== "complete" || session.payment_status !== "paid") return null;
  if (!user || !/^[0-9a-f-]{36}$/.test(user) || session.metadata.user_id !== user ||
    session.currency !== PACK.currency || session.amount_total !== PACK.amount || session.metadata.credits !== String(PACK.credits) ||
    !lines || lines.has_more || lines.data.length !== 1 || lines.data[0].price?.id !== price || lines.data[0].quantity !== 1) {
    throw new Error("Unexpected purchase details");
  }
  const intent = session.payment_intent;
  if (!intent || typeof intent === "string" || intent.status !== "succeeded" || intent.currency !== PACK.currency || intent.amount_received !== PACK.amount) throw new Error("Unverified payment");
  const charge = intent.latest_charge;
  if (!charge || typeof charge === "string") throw new Error("Unverified charge");
  return { checkout: session.id, user, intent: intent.id, refunded: charge.refunded || charge.disputed };
}
// Both webhook retries and out-of-order refund events are safe. Database updates
// are atomic and revocation is monotonic; a late payment event cannot restore it.
export async function fulfillPurchase(id: string, stripe = stripeClient()) {
  const session = await stripe.checkout.sessions.retrieve(id, { expand: ["line_items.data.price", "payment_intent.latest_charge"] });
  const purchase = validatePurchase(session, process.env.STRIPE_PRICE_ID!);
  if (!purchase) return;
  await rpc("app_apply_purchase", { p_checkout: purchase.checkout, p_user: purchase.user, p_intent: purchase.intent, p_refunded: purchase.refunded });
}
