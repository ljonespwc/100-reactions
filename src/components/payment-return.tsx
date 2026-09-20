"use client";
import { requestJson } from "@/lib/client-request";
import { useEffect, useState } from "react";
import { useAccount } from "./account";

export default function PaymentReturn() {
  const { user, open, localCheckout, ready } = useAccount();
  const userId = user?.id;
  const [notice, setNotice] = useState(""); const [retry, setRetry] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  useEffect(() => {
    if (dismissed || !ready) return;
    const query = new URLSearchParams(window.location.search);
    const result = query.get("checkout"); if (!result) return;
    const isTest = result === "test-success" || result === "test-cancelled";
    if (isTest && !localCheckout) return;
    let stopped = false; let timer: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    async function check(attempt = 0) {
      setCancelled(result === "cancelled" || result === "test-cancelled");
      if (result === "cancelled" || result === "test-cancelled") { setNotice("Checkout was cancelled. No runs were added."); return; }
      if ((result !== "success" && result !== "test-success") || !query.get("session_id")) return;
      if (!isTest && !userId) { setNotice("Sign in to check your purchase and available runs."); return; }
      setNotice("Confirming your purchase…");
      try {
        const data = await requestJson(`${isTest ? "/api/dev/checkout" : "/api/checkout"}?session_id=${encodeURIComponent(query.get("session_id")!)}`, {
          cache: "no-store", signal: controller.signal, message: "Your purchase couldn’t be checked yet.",
        });
        if (stopped) return;
        if (isTest && data.state === "test_complete") setNotice("Test checkout complete. No money was charged and no production runs were added.");
        else if (isTest && data.state === "expired") setNotice("This test checkout expired. You can start another from the preview modal.");
        else if (!isTest && data.state === "credited") { setNotice("100 runs added to your account."); window.dispatchEvent(new Event("reactions-account-change")); }
        else if (data.state === "revoked") setNotice("This purchase has been refunded or disputed; its runs are no longer available.");
        else if (attempt < 9) timer = setTimeout(() => void check(attempt + 1), 2000);
        else setNotice("Payment confirmation pending. Check again shortly—don’t pay again.");
      } catch { if (!stopped) setNotice("We couldn’t check your purchase yet. Try checking again before starting another checkout."); }
    }
    void check();
    return () => { stopped = true; controller.abort(); clearTimeout(timer); };
  }, [userId, retry, dismissed, localCheckout, ready]);
  if (!notice) return null;
  return <div className="payment-notice purchase-notice" role="status"><p>{notice}</p>{!cancelled && <div>{!user && !localCheckout ? <button onClick={open}>Sign in</button> : <button onClick={() => setRetry(n => n + 1)}>Check purchase</button>}</div>}<button className="history-close purchase-close" aria-label="Dismiss purchase status" onClick={() => {
    setDismissed(true);
    const url = new URL(window.location.href); url.searchParams.delete("checkout"); url.searchParams.delete("session_id"); window.history.replaceState(null, "", url.pathname + url.search); setNotice("");
  }}>×</button></div>;
}
