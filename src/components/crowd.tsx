"use client";
import { requestJson } from "@/lib/client-request";
import LocalCheckout from "./local-checkout";
import CrowdLabel from "./crowd-label";
import { crowdIdentity, DEFAULT_CROWD, CROWDS, CROWD_PREFERENCE_KEY, resolveCrowd } from "@/lib/crowd-catalog";
import ChallengeTarget from "./challenge-target";
import IdeaReel from "./idea-reel";
import CrowdHeadline from "./crowd-headline";
import { type CopyCrowdId } from "@/lib/crowd-copy";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import ReactionFace from "./reaction-face";
import { MAX_EVENT_LENGTH, isRecord, parseCrowdResult, crowdData, type CrowdResult } from "@/lib/crowd";
import { HISTORY_KEY, mergeHistory, parseHistory, persistHistory, type SavedCrowd } from "@/lib/history";

import CrowdExplorer from "./crowd-explorer";
import { type ViewMode } from "@/lib/views";
import { FREE_RUNS, readAllowance, type Allowance } from "@/lib/run-policy";
import { scoreCrowd } from "@/lib/impact";
import { useAccount } from "./account";

export default function Crowd({ active = true }: { active?: boolean }) {
  const account = useAccount();
  const [draft, setDraft] = useState("");
  const [inspirationOpen, setInspirationOpen] = useState(false);
  const [result, setResult] = useState<CrowdResult | null>(null);
  const [previousResult, setPreviousResult] = useState<CrowdResult | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [failure, setFailure] = useState<{ event: string; message: string; requestId?: string; contentBlocked: boolean } | null>(null);
  const [allowance, setAllowance] = useState<Allowance | null>(null);
  const [allowanceError, setAllowanceError] = useState(false);
  const [lastFreeResult, setLastFreeResult] = useState<string | null>(null);
  const [revealingResult, setRevealingResult] = useState<string | null>(null);
  const [replayVersion, setReplayVersion] = useState(0);
  const limitDialog = useRef<HTMLDialogElement>(null);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedCrowd[]>([]);
  const [accountHistory, setAccountHistory] = useState<SavedCrowd[]>([]);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [historyLoadFailed, setHistoryLoadFailed] = useState(false);
  const [historyCursor, setHistoryCursor] = useState<string | null>(null);
  const historyRequest = useRef<AbortController | null>(null);
  const visibleHistory = account.user ? accountHistory : history;
  const [historyNotice, setHistoryNotice] = useState<string | null>(null);
  const [selectedCrowd, setSelectedCrowd] = useState(DEFAULT_CROWD.id);
  const selectedVersion = CROWDS.find(crowd => crowd.id === selectedCrowd)!.version;
  const selectedIdentity = crowdIdentity({ crowdId: selectedCrowd, crowdVersion: selectedVersion });
  const [mode, setMode] = useState<ViewMode>("people");
  const [restored, setRestored] = useState(false);
  const historyDialog = useRef<HTMLDialogElement>(null);
  const inFlight = useRef(false);
  const allowanceVersion = useRef({ value: 0 });
  const textArea = useRef<HTMLTextAreaElement>(null);
  const count = Array.from(draft.trim()).length;
  const changeCrowd = useCallback((id: string) => {
    if (inFlight.current) return;
    setSelectedCrowd(id);
    setInspirationOpen(false);
    setResult(null);
    setPreviousResult(null);
    setFailure(null);
    setRestored(false);
    setMode("people");
    setLastFreeResult(null);
  }, []);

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
    if (!lastFreeResult || revealingResult !== lastFreeResult) return;
    // Let the full ripple finish before offering the next step.
    const timer = setTimeout(() => {
      if (textArea.current?.checkVisibility() && !document.querySelector("dialog[open]")) { limitDialog.current?.showModal(); }
      setLastFreeResult(null);
    }, 2800);
    return () => clearTimeout(timer);
  }, [lastFreeResult, revealingResult]);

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
      setHistoryNotice(entries.length ? "History imported." : "No history to import.");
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
    setPreviousResult(result);
    setReplayVersion(version => version + 1);
    setLastFreeResult(null);
    setSelectedCrowd(resolveCrowd(entry).id);
    setResult(entry);
    setDraft("");
    setFailure(null);
    setRestored(true);
    historyDialog.current?.close();
  }

  async function submit(event: string, retryId?: string) {
    event = event.trim();
    if (!account.ready || inFlight.current || !event || Array.from(event).length > MAX_EVENT_LENGTH) return;
    if (!retryId && allowance?.remaining === 0 && !allowance.localUnlimited && !allowance.paidRemaining) { limitDialog.current?.showModal(); return; }
    inFlight.current = true;
    ++allowanceVersion.current.value;
    setPending(event);
    setFailure(null);
    const requestId = retryId ?? crypto.randomUUID();
    let uncertain = true;
    let contentBlocked = false;
    try {
      const response = await fetch("/api/react", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event, requestId, ...selectedIdentity }), signal: AbortSignal.timeout(30_000),
      });
      const data: unknown = await response.json();
      const a = isRecord(data) ? readAllowance(data.allowance) : null;
      ++allowanceVersion.current.value;
      if (a) { setAllowance(a); setAllowanceError(false); }
      if (!response.ok) {
        const code = isRecord(data) ? data.code : null;
        contentBlocked = code === "content_blocked";
        uncertain = code === "in_progress" || code === "uncertain" || code === "unavailable";
        if (code === "free_limit") { limitDialog.current?.showModal(); return; }
        throw new Error(isRecord(data) && typeof data.error === "string" ? data.error : "The crowd couldn't finish reacting. Please try again.");
      }
      const nextResult = parseCrowdResult(data, requestId, event);
      setPreviousResult(result);
      setResult(nextResult);
      // Keep a new draft typed while this request was running.
      setDraft(current => current.trim() === event ? "" : current);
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
      try {
        setHistory(persistHistory(localStorage, sessionHistory));
        setHistoryNotice(null);
      } catch {
        setHistoryNotice("This crowd is available for this visit, but couldn't be saved in this browser. Previously saved crowds have been kept.");
      }
    } catch (error) {
      setFailure({ event, contentBlocked, requestId: uncertain ? requestId : undefined, message: error instanceof Error && error.name === "Error"
        ? error.message : "The response didn’t arrive. Check this request again to recover it without starting another run." });
    } finally {
      inFlight.current = false;
      setPending(null);
    }
  }

  async function purchaseRuns() {
    setPurchaseError(null);
    if (!account.user) limitDialog.current?.close();
    try { await account.purchase(); }
    catch (error) { setPurchaseError(error instanceof Error ? error.message : "Checkout couldn’t open. Please try again."); }
  }

  return (
    <>
      <dialog ref={limitDialog} className="history-dialog limit-dialog" aria-labelledby="limit-title" aria-describedby="limit-description" onClose={() => setPurchaseError(null)}>
        <div className="history-heading"><button type="button" className="history-close" aria-label="Close run limit" onClick={() => limitDialog.current?.close()}>×</button></div>
        <h2 id="limit-title">That’s your {allowance?.limit ?? FREE_RUNS} free runs.</h2>
        <p id="limit-description">Viewing and sharing saved reactions stays free.</p>
        <div className="run-pack"><strong>$10 <small className="run-currency">USD</small></strong><span className="run-pack-description">for 100 more runs (a full crowd each)</span></div>
        <div className="limit-actions">
        {account.localCheckout ? <LocalCheckout /> : account.enabled && account.checkout ? <button className="collection-cta" disabled={account.purchaseBusy} onClick={() => void purchaseRuns()}>{account.purchaseBusy ? "Opening checkout…" : "Get 100 more runs"}</button> : <p className="checkout-note">Checkout is unavailable.</p>}
        {purchaseError && <p className="history-notice" role="alert">{purchaseError}</p>}
        <button className="collection-cta secondary" type="button" onClick={() => limitDialog.current?.close()}>Keep exploring</button>
        </div>
      </dialog>
      <dialog ref={historyDialog} className="history-dialog" aria-labelledby="history-title" aria-describedby="history-description">
        <div className="history-heading"><div><h2 id="history-title">Your past reactions</h2></div>
          <button type="button" className="history-close" aria-label="Close history" onClick={() => historyDialog.current?.close()}>×</button>
        </div>
        <p id="history-description">{account.user ? "Saved privately to your account." : "Saved in this browser. Clearing site data removes this history."}</p>
        {account.user && <div className="history-account-tools"><button disabled={historyBusy} onClick={() => void importHistory()}>Import this browser’s history</button></div>}
        {historyBusy && <p role="status">Loading your history…</p>}
        {historyNotice && <p className="history-notice" role="alert">{historyNotice}</p>}
        {visibleHistory.length === 0 ? !historyBusy && !historyLoadFailed && <p className="history-empty">No saved crowds yet.</p> :
          <ol className="history-list">{visibleHistory.map((entry) => <li key={entry.requestId}>
            <button type="button" className="history-entry" disabled={!account.ready || !!pending} onClick={() => restore(entry)} aria-label={`Reopen: ${entry.event}`}>
              <time dateTime={entry.savedAt}>{new Date(entry.savedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</time>
              <CrowdLabel result={entry} />
              <span className="history-event">{entry.event}</span>
              <span className="history-impact">Reaction score {scoreCrowd(entry).score}/100</span>
              <span className="history-preview"><span aria-hidden="true">{entry.reactions.slice(0, 6).map(r => { const data = crowdData(entry); return <span key={r.personId}><ReactionFace person={data.people.find(p => p.id === r.personId)!} reaction={data.reactionById.get(r.reactionId)!} /></span>; })}</span></span>
            </button>
          </li>)}</ol>}
        {account.user && historyCursor && <button type="button" className="account-text-button" disabled={historyBusy} onClick={() => void loadOlderHistory()}>Load older</button>}
        {account.user && historyLoadFailed && !historyCursor && <button type="button" className="account-text-button" disabled={historyBusy} onClick={() => void openHistory()}>Reload history</button>}
      </dialog>
      <section className="intro" aria-labelledby="page-title">
        <CrowdHeadline key={selectedCrowd} crowd={selectedIdentity} />
        <p className="hero-tagline">Cerebral. Fun. <em>Ridiculous.</em></p>
        <div className="composer-crowd">
          <div className="crowd-picker">
            <select className="crowd-label" aria-label="Choose your crowd" value={selectedCrowd} disabled={!!pending} onChange={event => {
              const id = event.target.value;
              changeCrowd(id);
              try { localStorage.setItem(CROWD_PREFERENCE_KEY, id); } catch { /* Keep the selection for this visit. */ }
              // Explicit selection also survives refresh of a crowd-specific URL.
              const url = new URL(window.location.href);
              if (url.searchParams.has("crowd")) {
                url.searchParams.set("crowd", id);
                window.history.replaceState(null, "", url);
              }
            }}>
              {CROWDS.map(crowd => <option key={crowd.id} value={crowd.id} disabled={!crowd.enabled}>Crowd: {crowd.name}</option>)}
            </select>
            <svg aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
        <Suspense fallback={null}><ChallengeTarget onCrowd={changeCrowd} /></Suspense>
        <div className="event-entry-layout">
          <div className="event-compose-column">
            <form onSubmit={(e) => { e.preventDefault(); void submit(draft); }} className="composer">
              <label className="sr-only" htmlFor="event">What happened?</label>
              <textarea id="event" ref={textArea} value={draft} rows={2}
                placeholder="Give this crowd something to react to. Go crazy. Play God. How high can you score?"
                aria-describedby="event-hint" aria-invalid={count > MAX_EVENT_LENGTH}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void submit(draft); } }} />
              <div className="composer-bottom"><span id="event-hint" className={count > MAX_EVENT_LENGTH ? "limit-error" : "hint"}>{count.toLocaleString()} / 500 characters</span>
                <button className="submit" type="submit" disabled={!account.ready || !!pending || count === 0 || count > MAX_EVENT_LENGTH}>{pending ? "Reacting…" : "Show their reactions"}</button>
              </div>
            </form>
            <IdeaReel key={selectedCrowd} crowdId={selectedCrowd as CopyCrowdId} open={inspirationOpen} onOpenChange={setInspirationOpen} onChoose={event => { setDraft(event); textArea.current?.focus(); }} />
            {!allowance?.localUnlimited && <div className="run-allowance">{allowanceError ? "Couldn’t check your remaining runs." : allowance ? <>
              <span>{allowance.remaining > 0
                ? `${allowance.remaining} free ${allowance.remaining === 1 ? "run" : "runs"} left`
                : allowance.paidRemaining
                  ? `${allowance.paidRemaining} ${allowance.paidRemaining === 1 ? "run" : "runs"} left`
                  : "No runs left"}</span>
              {allowance.reason === "paused" && <span> · New reactions are paused.</span>}
              {allowance.reason === "daily_limit" && <span> · Today’s generation limit has been reached.</span>}
              {!allowance.localUnlimited && allowance.remaining === 0 && !allowance.paidRemaining && <button type="button" onClick={() => limitDialog.current?.showModal()}>More runs</button>}
            </> : "Checking free runs…"}</div>}
          </div>
        </div>
      </section>

      <CrowdExplorer crowd={selectedIdentity} gridInactive={inspirationOpen} impactPosition="below" result={result} previousResult={previousResult} pending={!!pending} replayVersion={replayVersion} onRevealStart={setRevealingResult} mode={mode} onMode={setMode}
        historyButton={null} toolbarEnd={<button type="button" className="history-button" onClick={openHistory} aria-haspopup="dialog" disabled={!!pending}>Your history</button>}>
        <div className={pending ? "status" : "status sr-only"} role="status" aria-live="polite">{pending ? "The crowd is reacting…" : restored ? "Saved reactions restored." : result ? `${result.reactions.length} reactions ready.` : ""}</div>
        {historyNotice && <p className="history-notice" role="alert">{historyNotice}</p>}
        {pending && <p className="pending-event">Reacting to: “{pending}”</p>}
        {failure && <div className={failure.contentBlocked ? "error moderation-notice" : "error"} role="alert">
          {failure.contentBlocked ? <>
            <p>{failure.message}</p>
            <button type="button" className="history-close" aria-label="Dismiss event notice" onClick={() => setFailure(null)}>×</button>
          </> : <><div><span>{failure.message}</span><p>Event: “{failure.event}”</p></div><button type="button" disabled={!!pending} onClick={() => void submit(failure.event, failure.requestId)}>{failure.requestId ? "Check this request again" : "Try this event again"}</button></>}
        </div>}
      </CrowdExplorer>
    </>
  );
}
