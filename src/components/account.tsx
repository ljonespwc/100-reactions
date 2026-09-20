"use client";

import { requestJson, RequestError } from "@/lib/client-request";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type User = { id: string; email: string; owner?: boolean };
type Account = { loadError: string; ready: boolean; enabled: boolean; user: User | null; epoch: number; open: () => void; purchase: () => Promise<void>; purchaseBusy: boolean; refresh: () => Promise<void>; checkout: boolean; localCheckout: boolean };
const AccountContext = createContext<Account>({ loadError: "", ready: false, enabled: false, user: null, epoch: 0, open: () => {}, purchase: async () => {}, purchaseBusy: false, refresh: async () => {}, checkout: false, localCheckout: false });
export const useAccount = () => useContext(AccountContext);

export async function accountAction<T = Record<string, unknown>>(body: Record<string, unknown>) {
  return requestJson<T>("/api/account", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    message: "Your account request couldn’t finish. Please try again.",
  });
}
function CodeInput({ value, onChange }: { value: string[]; onChange: (digits: string[]) => void }) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  function focus(index: number) { inputs.current[Math.max(0, Math.min(5, index))]?.focus(); }
  function update(index: number, raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 6 - index); const next = [...value];
    if (!digits) next[index] = "";
    else [...digits].forEach((digit, offset) => { next[index + offset] = digit; });
    onChange(next); if (digits) focus(index + digits.length);
  }
  return <fieldset className="code-field"><legend>Six-digit code</legend><div className="code-digits">{value.map((digit, i) => <input key={i} ref={el => { inputs.current[i] = el; }} aria-label={`Digit ${i + 1} of 6`} value={digit} type="text" inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={6} required
    onFocus={event => event.currentTarget.select()} onChange={event => update(i, event.target.value)}
    onPaste={event => { event.preventDefault(); update(i, event.clipboardData.getData("text")); }}
    onKeyDown={event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); focus(i + (event.key === "ArrowLeft" ? -1 : 1)); }
      if (event.key === "Backspace" && !digit && i > 0) { event.preventDefault(); const next = [...value]; next[i - 1] = ""; onChange(next); focus(i - 1); }
    }} />)}</div></fieldset>;
}

export default function AccountProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ ready: false, enabled: false, user: null as User | null, epoch: 0, checkout: false, localCheckout: false });
  const [loadError, setLoadError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const checkoutRequest = useRef<string | null>(null);
  const checkoutInFlight = useRef(false);
  const purchaseAfterSignIn = useRef(false);
  const refreshVersion = useRef(0);
  const [email, setEmail] = useState(""); const [destination, setDestination] = useState("");
  const [digits, setDigits] = useState(Array<string>(6).fill(""));
  const [cooldown, setCooldown] = useState(0); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const open = useCallback(() => { purchaseAfterSignIn.current = false; setError(""); dialog.current?.showModal(); }, []);
  const refresh = useCallback(async () => {
    const version = ++refreshVersion.current;
    try {
      const data = await requestJson<{ enabled: boolean; user: User | null; checkout: boolean; localCheckout: boolean }>("/api/account", {
        cache: "no-store", message: "Your account couldn’t be checked. Please try again.",
      });
      if (version !== refreshVersion.current) return;
      setLoadError("");
      setState(previous => ({ ready: true, enabled: data.enabled === true, user: data.user ?? null,
        checkout: data.checkout === true, localCheckout: data.localCheckout === true,
        epoch: previous.epoch + (previous.user && previous.user.id !== data.user?.id ? 1 : 0) }));
    } catch (error) {
      if (version !== refreshVersion.current) return;
      if (error instanceof RequestError && error.status === 401) {
        setLoadError("");
        setState(previous => ({ ...previous, ready: true, enabled: true, user: null, epoch: previous.epoch + (previous.user ? 1 : 0) }));
        return;
      }
      setLoadError(error instanceof Error ? error.message : "Your account couldn’t be checked. Please try again.");
      throw error;
    }
  }, []);
  useEffect(() => {
    const sync = () => { void refresh().catch(() => {}); };
    sync(); window.addEventListener("focus", sync);
    return () => window.removeEventListener("focus", sync);
  }, [refresh]);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(value => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);
  async function send() {
    setBusy(true); setError("");
    try { const data = await accountAction<{ destination: string; cooldown: number }>({ action: "send", email }); setDestination(data.destination); setDigits(Array<string>(6).fill("")); setCooldown(data.cooldown); }
    catch (error) { setError(error instanceof Error ? error.message : "Please try again."); }
    finally { setBusy(false); }
  }
  async function verify() {
    setBusy(true); setError("");
    try {
      await accountAction({ action: "verify", code: digits.join("") });
      await refresh();
      setDestination("");
      window.dispatchEvent(new Event("reactions-account-change"));
      const continueToCheckout = purchaseAfterSignIn.current && dialog.current?.open;
      purchaseAfterSignIn.current = false;
      if (continueToCheckout) await startCheckout();
      else dialog.current?.close();
    }
    catch (error) { setError(error instanceof Error ? error.message : "Please try again."); }
    finally { setBusy(false); }
  }
  async function signout() {
    setBusy(true); setError("");
    try { await accountAction({ action: "signout" }); await refresh(); setEmail(""); setDestination(""); dialog.current?.close(); window.dispatchEvent(new Event("reactions-account-change")); }
    catch (error) { setError(error instanceof Error ? error.message : "Please try again."); }
    finally { setBusy(false); }
  }
  async function startCheckout() {
    if (checkoutInFlight.current) return;
    checkoutInFlight.current = true;
    setBusy(true); setError("");
    try {
      const data = await requestJson<{ url: string }>("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: checkoutRequest.current ??= crypto.randomUUID() }),
        message: "Checkout couldn’t open. Please try again.",
      });
      if (typeof data.url !== "string" || new URL(data.url).origin !== "https://checkout.stripe.com") throw new Error("Checkout couldn’t open. Please try again.");
      window.location.assign(data.url);
    } finally { checkoutInFlight.current = false; setBusy(false); }
  }
  async function buy() {
    try { await startCheckout(); }
    catch (error) { setError(error instanceof Error ? error.message : "Checkout couldn’t open. Please try again."); }
  }
  async function purchase() {
    if (!state.user) {
      open();
      purchaseAfterSignIn.current = true;
      return;
    }
    await startCheckout();
  }
  return <AccountContext.Provider value={{ ...state, loadError, refresh, open, purchase, purchaseBusy: busy }}>
    {children}
    <dialog ref={dialog} className="history-dialog account-dialog" aria-labelledby="account-title" onClose={() => { purchaseAfterSignIn.current = false; }}>
      <div className="history-heading"><h2 id="account-title">{state.user ? "Your account" : destination ? "Check your inbox" : "Continue with email"}</h2><button type="button" className="history-close" aria-label="Close account" onClick={() => dialog.current?.close()}>×</button></div>
      {state.user ? <>
        <p>Signed in as <strong>{state.user.email}</strong></p>
        <div className="run-pack"><strong>$10 <small className="run-currency">USD</small></strong><span className="run-pack-description">for 100 more runs (100 reactions each)</span></div>
        {state.checkout ? <button className="collection-cta" disabled={busy} onClick={() => void buy()}>{busy ? "Opening checkout…" : "Get 100 more runs"}</button> : <p>Checkout is unavailable.</p>}
        <div className="account-footer">
        {state.user.owner && <a href="/admin/reports" className="account-text-button">Review reports</a>}
        <button className="account-text-button" disabled={busy} onClick={() => void signout()}>Sign out</button>
        </div>
      </> : destination ? <form onSubmit={event => { event.preventDefault(); void verify(); }}>
        <p>Enter the code sent to <strong>{destination}</strong>. It expires in 10 minutes.</p>
        <CodeInput value={digits} onChange={setDigits} />
        <button className="collection-cta" disabled={busy || digits.join("").length !== 6}>{busy ? "Checking…" : "Continue"}</button>
        <div className="account-secondary"><button type="button" disabled={busy || cooldown > 0} onClick={() => void send()}>{cooldown ? `Resend in ${cooldown}s` : "Resend code"}</button><button type="button" disabled={busy} onClick={() => setDestination("")}>Change email</button></div>
      </form> : <form onSubmit={event => { event.preventDefault(); void send(); }}>
        <p>Access your saved reactions and remaining runs on any device.</p>
        <label className="account-label" htmlFor="account-email">Email address</label><input id="account-email" type="email" autoFocus autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} />
        <button className="collection-cta" disabled={busy || cooldown > 0}>{busy ? "Sending…" : cooldown ? `Send in ${cooldown}s` : "Send code"}</button>
      </form>}
      {error && <p className="history-notice" role="alert">{error}</p>}
    </dialog>
  </AccountContext.Provider>;
}
