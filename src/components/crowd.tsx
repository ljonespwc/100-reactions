"use client";
import { requestJson } from "@/lib/client-request";
import LocalCheckout from "./local-checkout";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MAX_EVENT_LENGTH, isRecord, parseCrowdResult, reactionById, type CrowdResult } from "@/lib/crowd";
import { HISTORY_KEY, mergeHistory, parseHistory, persistHistory, type SavedCrowd } from "@/lib/history";

import CrowdExplorer from "./crowd-explorer";
import ShareReaction from "./share-reaction";
import { type ViewMode } from "@/lib/views";
import { readAllowance, type Allowance } from "@/lib/run-policy";
import { scoreCrowd } from "@/lib/impact";
import { useAccount } from "./account";

const examples = [
  { label: "A three-day weekend", event: "Starting tomorrow, everyone gets a three-day weekend." },
  { label: "No more sleep", event: "Scientists announce that nobody needs to sleep anymore." },
  { label: "Animals can talk", event: "Animals can now talk, but only for five minutes a day." },
];

async function saveDesktopBackup(entries: SavedCrowd[]): Promise<"saved" | "failed"> {
  try {
    const response = await fetch("/api/history-backup", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ version: 1, entries }), signal: AbortSignal.timeout(10_000),
    });
    return response.ok ? "saved" : "failed";
  } catch {
    return "failed";
  }
}

export default function Crowd({ active = true }: { active?: boolean }) {
  const account = useAccount();
  const { enabled: accountsEnabled, open: openAccount } = account;
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState<CrowdResult | null>(null);
  const [previousResult, setPreviousResult] = useState<CrowdResult | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [failure, setFailure] = useState<{ event: string; message: string; requestId?: string } | null>(null);
  const [allowance, setAllowance] = useState<Allowance | null>(null);
  const [allowanceError, setAllowanceError] = useState(false);
  const [lastFreeResult, setLastFreeResult] = useState<string | null>(null);
  const limitDialog = useRef<HTMLDialogElement>(null);
  const [history, setHistory] = useState<SavedCrowd[]>([]);
  const [accountHistory, setAccountHistory] = useState<SavedCrowd[]>([]);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [historyLoadFailed, setHistoryLoadFailed] = useState(false);
  const [historyCursor, setHistoryCursor] = useState<string | null>(null);
  const historyRequest = useRef<AbortController | null>(null);
  const visibleHistory = account.user ? accountHistory : history;
  const [historyNotice, setHistoryNotice] = useState<string | null>(null);
  const [mode, setMode] = useState<ViewMode>("people");
  const [restored, setRestored] = useState(false);
  const [desktopBackup, setDesktopBackup] = useState<"idle" | "saved" | "failed">("idle");
  const historyDialog = useRef<HTMLDialogElement>(null);
  const inFlight = useRef(false);
  const allowanceVersion = useRef({ value: 0 });
  const textArea = useRef<HTMLTextAreaElement>(null);
  const count = Array.from(draft.trim()).length;

  useEffect(() => {
    if (!active || !account.ready) return;
    const sequence = allowanceVersion.current;
    let controller: AbortController | undefined;
    async function refreshAllowance() {
      if (inFlight.current) return;
      const version = ++sequence.value;
      controller?.abort();
      controller = new AbortController();
      const signal = controller.signal;
      try {
        const data = await requestJson("/api/allowance", {
          cache: "no-store", signal, message: "Run availability couldn’t be checked.",
        });
        if (version !== sequence.value || signal.aborted) return;
        const a = readAllowance(data.allowance);
        if (!a) throw new Error("Unavailable");
        setAllowance(a);
        setAllowanceError(false);
      } catch {
        if (!signal.aborted && version === sequence.value) setAllowanceError(true);
      }
    }
    void refreshAllowance();
    window.addEventListener("focus", refreshAllowance);
    window.addEventListener("reactions-account-change", refreshAllowance);
    return () => {
      ++sequence.value;
      controller?.abort();
      window.removeEventListener("focus", refreshAllowance);
      window.removeEventListener("reactions-account-change", refreshAllowance);
    };
  }, [active, account.ready, account.user?.id]);

  useEffect(() => () => historyRequest.current?.abort(), []);

  useEffect(() => {
    if (!lastFreeResult) return;
    // Let the full ripple finish before offering the next step.
    const timer = setTimeout(() => {
      if (textArea.current?.checkVisibility() && !document.querySelector("dialog[open]")) { if (accountsEnabled) openAccount(); else limitDialog.current?.showModal(); }
      setLastFreeResult(null);
    }, 1400);
    return () => clearTimeout(timer);
  }, [lastFreeResult, accountsEnabled, openAccount]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    let active = true;
    async function backUpExistingHistory() {
      try {
        const entries = parseHistory(localStorage.getItem(HISTORY_KEY));
        if (!entries.length) return;
        const outcome = await saveDesktopBackup(entries);
        if (active) setDesktopBackup(outcome);
      } catch {
        if (active) setDesktopBackup("failed");
      }
    }
    void backUpExistingHistory();
    return () => { active = false; };
  }, []);

  async function loadAccountHistory(cursor: string | null = null) {
    historyRequest.current?.abort();
    const controller = new AbortController();
    historyRequest.current = controller;
    const data = await requestJson(`/api/history${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`, {
      cache: "no-store", signal: controller.signal,
      message: "Your account history couldn’t load. Please try again.",
    });
    const entries = parseHistory(JSON.stringify(data));
    if (controller.signal.aborted) return;
    setHistoryLoadFailed(false);
    setAccountHistory(current => cursor ? mergeHistory(current, entries) : entries);
    setHistoryCursor(typeof data.nextCursor === "string" ? data.nextCursor : null);
  }
  async function loadOlderHistory() {
    if (historyBusy || !historyCursor) return;
    setHistoryBusy(true);
    setHistoryNotice(null);
    try { await loadAccountHistory(historyCursor); }
    catch (error) { setHistoryNotice(error instanceof Error ? error.message : "History couldn’t load."); }
    finally { setHistoryBusy(false); }
  }
  async function importHistory() {
    setHistoryBusy(true); setHistoryNotice(null);
    try {
      const entries = parseHistory(localStorage.getItem(HISTORY_KEY));
      for (let start = 0; start < entries.length; start += 50) {
        await requestJson("/api/history", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ version: 1, entries: entries.slice(start, start + 50) }),
          message: "The import couldn’t finish. Your browser history is unchanged; it’s safe to retry.",
        });
      }
      await loadAccountHistory();
      setHistoryNotice(entries.length ? "Browser history copied to your account. The originals are still on this device." : "There are no saved crowds in this browser to import.");
    } catch (error) { setHistoryNotice(error instanceof Error ? error.message : "History couldn’t be imported."); }
    finally { setHistoryBusy(false); }
  }
  async function openHistory() {
    historyDialog.current?.showModal();
    if (historyBusy) return;
    setHistoryNotice(null);
    if (account.user) {
      setHistoryLoadFailed(false);
      setHistoryBusy(true);
      try { await loadAccountHistory(); }
      catch (error) {
        setHistoryLoadFailed(true);
        setHistoryNotice(error instanceof Error ? error.message : "History couldn’t load.");
      }
      finally { setHistoryBusy(false); }
      return;
    }
    try {
      setHistory(mergeHistory(history, parseHistory(localStorage.getItem(HISTORY_KEY))));
    } catch {
      setHistoryNotice("Saved history couldn't be read. Results from this visit are still available below.");
    }
  }

  function restore(entry: SavedCrowd) {
    if (!account.ready || inFlight.current) return;
    setResult(entry);
    setDraft(entry.event);
    setFailure(null);
    setRestored(true);
    historyDialog.current?.close();
  }

  async function submit(event: string, retryId?: string) {
    event = event.trim();
    if (!account.ready || inFlight.current || !event || Array.from(event).length > MAX_EVENT_LENGTH) return;
    if (!retryId && allowance?.remaining === 0 && !allowance.localUnlimited && !allowance.paidRemaining) { if (account.enabled) account.open(); else limitDialog.current?.showModal(); return; }
    inFlight.current = true;
    ++allowanceVersion.current.value;
    setPending(event);
    setFailure(null);
    const requestId = retryId ?? crypto.randomUUID();
    let uncertain = true;
    try {
      const response = await fetch("/api/react", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event, requestId }), signal: AbortSignal.timeout(30_000),
      });
      const data: unknown = await response.json();
      const a = isRecord(data) ? readAllowance(data.allowance) : null;
      ++allowanceVersion.current.value;
      if (a) { setAllowance(a); setAllowanceError(false); }
      if (!response.ok) {
        const code = isRecord(data) ? data.code : null;
        uncertain = code === "in_progress" || code === "uncertain" || code === "unavailable";
        if (code === "free_limit") { if (account.enabled) account.open(); else limitDialog.current?.showModal(); return; }
        throw new Error(isRecord(data) && typeof data.error === "string" ? data.error : "The crowd couldn't finish reacting. Please try again.");
      }
      const nextResult = parseCrowdResult(data, requestId, event);
      setPreviousResult(result);
      setResult(nextResult);
      setRestored(false);
      if (a?.remaining === 0 && !a.localUnlimited && !a.paidRemaining) setLastFreeResult(requestId);
      // The server knows which identity owned this request, even if sign-in
      // completed while the request was in flight.
      if (account.user || (isRecord(data) && data.historyScope === "account")) {
        setAccountHistory(current => mergeHistory([{ ...nextResult, savedAt: new Date().toISOString() }], current));
        return;
      }
      const sessionHistory = mergeHistory([{ ...nextResult, savedAt: new Date().toISOString() }], history);
      setHistory(sessionHistory);
      let backupEntries = sessionHistory;
      try {
        backupEntries = persistHistory(localStorage, sessionHistory);
        setHistory(backupEntries);
        setHistoryNotice(null);
      } catch {
        setHistoryNotice("This crowd is available for this visit, but couldn't be saved in this browser. Previously saved crowds have been kept.");
      }
      if (process.env.NODE_ENV === "development") {
        void saveDesktopBackup(backupEntries).then(setDesktopBackup);
      }
    } catch (error) {
      setFailure({ event, requestId: uncertain ? requestId : undefined, message: error instanceof Error && error.name === "Error"
        ? error.message : "The response didn’t arrive. Check this request again to recover it without starting another run." });
    } finally {
      inFlight.current = false;
      setPending(null);
    }
  }

  return (
    <>
      <dialog ref={limitDialog} className="history-dialog limit-dialog" aria-labelledby="limit-title" aria-describedby="limit-description">
        <div className="history-heading"><p className="eyebrow">KEEP THE PERSPECTIVES COMING</p><button type="button" className="history-close" aria-label="Close run limit" onClick={() => limitDialog.current?.close()}>×</button></div>
        <span className="limit-emoji" aria-hidden="true">👏</span>
        <h2 id="limit-title">That’s your three free runs.</h2>
        <p id="limit-description">Your crowds are yours to revisit and share. Want to see what happens next?</p>
        <div className="run-pack"><strong>US$10 <span>for 100 more runs</span></strong><p>Each run gives you all 100 people’s reactions to one event.</p></div>
        {account.localCheckout ? <LocalCheckout /> : account.enabled ? <button className="collection-cta" onClick={() => { limitDialog.current?.close(); account.open(); }}>Open my account</button> : <p className="checkout-note">Paid packs are coming soon. Checkout isn’t available yet.</p>}
        <button className="collection-cta" type="button" onClick={() => limitDialog.current?.close()}>Back to my crowd</button>
        <p className="limit-sharing">Viewing and sharing your saved crowds stays free. No account required.</p>
      </dialog>
      <dialog ref={historyDialog} className="history-dialog" aria-labelledby="history-title" aria-describedby="history-description">
        <div className="history-heading"><div><p className="eyebrow">PREVIOUS PERSPECTIVES</p><h2 id="history-title">Your past crowds</h2></div>
          <button type="button" className="history-close" aria-label="Close history" onClick={() => historyDialog.current?.close()}>×</button>
        </div>
        <p id="history-description">{account.user ? "Private history saved to your account, available in every browser where you sign in." : "Saved in this browser. Reopen a crowd without running it again."}</p>
        {account.user && <div className="history-account-tools"><p>Have older crowds saved on this device?</p><button disabled={historyBusy} onClick={() => void importHistory()}>Import this browser’s history</button></div>}
        {historyBusy && <p role="status">Loading your history…</p>}
        {historyNotice && <p className="history-notice" role="alert">{historyNotice}</p>}
        {visibleHistory.length === 0 ? !historyBusy && !historyLoadFailed && <p className="history-empty">Your next crowd starts your history.</p> :
          <ol className="history-list">{visibleHistory.map((entry) => <li key={entry.requestId}>
            <button type="button" className="history-entry" onClick={() => restore(entry)} aria-label={`Reopen: ${entry.event}`}>
              <time dateTime={entry.savedAt}>{new Date(entry.savedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</time>
              <span className="history-event">{entry.event}</span>
              <span className="history-impact">Crowd Impact · {scoreCrowd(entry).score} / 100</span>
              <span className="history-preview"><span aria-hidden="true">{entry.reactions.slice(0, 6).map((r) => reactionById.get(r.reactionId)!.emoji).join(" ")}</span><span>See It</span></span>
            </button>
          </li>)}</ol>}
        {account.user && historyCursor && <button type="button" className="account-text-button" disabled={historyBusy} onClick={() => void loadOlderHistory()}>Load older</button>}
        {account.user && historyLoadFailed && !historyCursor && <button type="button" className="account-text-button" disabled={historyBusy} onClick={() => void openHistory()}>Reload history</button>}
        <p className="history-footnote">{account.user ? "Your account history remains saved when you sign out." : "History stays on this device. Clearing this site’s browser data removes it."}</p>
        {desktopBackup === "saved" && <p className="history-footnote">Desktop backup updated: <strong>100-reactions-history.json</strong></p>}
        {desktopBackup === "failed" && <p className="history-notice" role="alert">Desktop backup couldn’t update. Existing backup files have been kept.</p>}
      </dialog>
      <section className="intro" aria-labelledby="page-title">
        <p className="eyebrow">ONE EVENT. A HUNDRED PERSPECTIVES.</p>
        <h1 id="page-title">What just <span>happened?</span></h1>
        <p className="lede">Tell 100 people. See how they feel. Discover who surprises you.</p>
        <form onSubmit={(e) => { e.preventDefault(); void submit(draft); }} className="composer">
          <label className="sr-only" htmlFor="event">What happened?</label>
          <textarea id="event" ref={textArea} value={draft} rows={2}
            placeholder="Starting tomorrow, everyone gets a three-day weekend."
            aria-describedby="event-hint" aria-invalid={count > MAX_EVENT_LENGTH}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void submit(draft); } }} />
          <div className="composer-bottom"><span id="event-hint" className={count > MAX_EVENT_LENGTH ? "limit-error" : "hint"}>{count.toLocaleString()} / 500 characters</span>
            <button className="submit" type="submit" disabled={!account.ready || !!pending || count === 0 || count > MAX_EVENT_LENGTH}>{pending ? "Reacting…" : "Show their reactions"}<span aria-hidden="true">↗</span></button>
          </div>
        </form>
        <div className="run-allowance">{allowanceError ? "Run availability couldn’t be checked. The server will verify it before generating." : allowance ? <>
          <span>{allowance.localUnlimited ? "Local dev · unlimited runs" : `${allowance.remaining} of 3 free runs left`}</span>
          {!!allowance.paidRemaining && <span> · {allowance.paidRemaining} paid runs left</span>}
          {allowance.reason === "paused" && <span> · New reactions are paused.</span>}
          {allowance.reason === "daily_limit" && <span> · Today’s generation limit has been reached.</span>}
          {!allowance.localUnlimited && allowance.remaining === 0 && <button type="button" onClick={() => account.enabled ? account.open() : limitDialog.current?.showModal()}>More runs</button>}
          {allowance.localUnlimited && <button type="button" onClick={() => limitDialog.current?.showModal()}>Preview payment modal</button>}
          <small>{allowance.localUnlimited ? "Local testing only · normal Jev API costs still apply." : account.enabled ? "Three free runs per connection. Sign-in doesn’t reset the allowance." : "Local preview · browsers on this Mac share this allowance."}</small>
        </> : "Checking free runs…"}</div>
        <div className="examples"><span>Or try</span>{examples.map((example) => <button key={example.label} type="button" onClick={() => { setDraft(example.event); textArea.current?.focus(); }}>{example.label}<span aria-hidden="true"> +</span></button>)}</div>
      </section>

      <CrowdExplorer result={result} previousResult={previousResult} pending={!!pending} restored={restored} mode={mode} onMode={setMode}
        historyButton={<div className="crowd-actions"><Link className="collection-shortcut" href="/leaderboard"><span aria-hidden="true">↗</span> Leaderboard</Link><button type="button" className="history-button" onClick={openHistory} aria-haspopup="dialog" disabled={!!pending}>History</button></div>}>
        <div className="status" role="status" aria-live="polite">{pending ? "The crowd is reacting…" : restored ? "Saved reactions restored. No new run." : result ? "100 reactions ready. Hover or focus a person to see their perspective." : "Everyone’s waiting for your first event."}</div>
        {historyNotice && <p className="history-notice" role="alert">{historyNotice}</p>}
        {desktopBackup === "failed" && <p className="history-notice" role="alert">Desktop backup couldn’t update. This crowd is still available on the page.</p>}
        {pending && <p className="pending-event">Reacting to: “{pending}”</p>}
        {failure && <div className="error" role="alert"><div><strong>{failure.message}</strong><p>Event: “{failure.event}”</p></div><button type="button" disabled={!!pending} onClick={() => void submit(failure.event, failure.requestId)}>{failure.requestId ? "Check this request again" : "Try this event again"}</button></div>}
        {result && <div className="event-result"><span>{pending || failure ? "PREVIOUS REACTIONS" : restored ? "FROM HISTORY" : "REACTING TO"}</span><p>“{result.event}”</p><ShareReaction result={result} mode={mode} pending={!!pending} /></div>}
      </CrowdExplorer>
    </>
  );
}
