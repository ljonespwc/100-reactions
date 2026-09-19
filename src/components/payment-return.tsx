"use client";
import { useEffect, useState } from "react";
import { useAccount } from "./account";

export default function PaymentReturn() {
  const { user, open } = useAccount();
  const userId = user?.id;
  const [notice, setNotice] = useState(""); const [retry, setRetry] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    if (dismissed) return;
    const query = new URLSearchParams(window.location.search);
    const result = query.get("checkout"); if (!result) return;
    let stopped = false; let timer: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    async function check(attempt = 0) {
      if (result === "cancelled") { setNotice("Checkout was cancelled. No runs were added."); return; }
      if (result !== "success" || !query.get("session_id")) return;
      if (!userId) { setNotice("Sign in to check your purchase and available runs."); return; }
      setNotice("Confirming your purchase…");
      try {
        const response = await fetch(`/api/checkout?session_id=${encodeURIComponent(query.get("session_id")!)}`, { cache: "no-store", signal: controller.signal });
        const data = await response.json(); if (!response.ok) throw new Error(data.error);
        if (stopped) return;
        if (data.state === "credited") { setNotice("You’re all set. Your 100 runs have been added to your account."); window.dispatchEvent(new Event("reactions-account-change")); }
        else if (data.state === "revoked") setNotice("This purchase has been refunded or disputed; its runs are no longer available.");
        else if (attempt < 9) timer = setTimeout(() => void check(attempt + 1), 2000);
        else setNotice("Your payment confirmation is still on its way. Check again shortly—there’s no need to pay again.");
      } catch { if (!stopped) setNotice("We couldn’t check your purchase yet. Try checking again before starting another checkout."); }
    }
    void check();
    return () => { stopped = true; controller.abort(); clearTimeout(timer); };
  }, [userId, retry, dismissed]);
  if (!notice) return null;
  return <div className="payment-notice" role="status"><p>{notice}</p><div>{!user ? <button onClick={open}>Sign in</button> : <button onClick={() => setRetry(n => n + 1)}>Check purchase</button>}<button aria-label="Dismiss purchase status" onClick={() => {
    setDismissed(true);
    const url = new URL(window.location.href); url.searchParams.delete("checkout"); url.searchParams.delete("session_id"); window.history.replaceState(null, "", url.pathname + url.search); setNotice("");
  }}>Dismiss</button></div></div>;
}
