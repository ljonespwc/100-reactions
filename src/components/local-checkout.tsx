"use client";
import { requestJson } from "@/lib/client-request";
import { useRef, useState } from "react";

export default function LocalCheckout() {
  const requestId = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function checkout() {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const data = await requestJson<{ url: string }>("/api/dev/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: requestId.current ??= crypto.randomUUID() }),
        message: "Test checkout couldn’t open. Please try again.",
      });
      if (typeof data.url !== "string" || new URL(data.url).origin !== "https://checkout.stripe.com") throw new Error("Test checkout couldn’t open. Please try again.");
      window.location.assign(data.url);
    } catch (error) { setError(error instanceof Error ? error.message : "Please try again."); setBusy(false); }
  }
  return <>
    <button type="button" className="collection-cta" disabled={busy} onClick={() => void checkout()}>{busy ? "Opening test checkout…" : "Try Stripe test checkout"}</button>
    <p className="checkout-note">Test mode · no real charge or account required. Use card 4242 4242 4242 4242, any future expiry and any three-digit CVC. No production credits are added.</p>
    {error && <p className="history-notice" role="alert">{error}</p>}
  </>;
}
