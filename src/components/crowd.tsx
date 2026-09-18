"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { MAX_EVENT_LENGTH, isRecord, parseCrowdResult, people, reactionById, type CrowdResult } from "@/lib/crowd";
import { HISTORY_KEY, mergeHistory, parseHistory, persistHistory, type SavedCrowd } from "@/lib/history";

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

export default function Crowd() {
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState<CrowdResult | null>(null);
  const [previousResult, setPreviousResult] = useState<CrowdResult | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [failure, setFailure] = useState<{ event: string; message: string } | null>(null);
  const [history, setHistory] = useState<SavedCrowd[]>([]);
  const [historyNotice, setHistoryNotice] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const [desktopBackup, setDesktopBackup] = useState<"idle" | "saved" | "failed">("idle");
  const historyDialog = useRef<HTMLDialogElement>(null);
  const inFlight = useRef(false);
  const textArea = useRef<HTMLTextAreaElement>(null);
  const count = Array.from(draft.trim()).length;
  const selected = new Map(result?.reactions.map((entry) => [entry.personId, entry.reactionId]));
  const previous = new Map(previousResult?.reactions.map((entry) => [entry.personId, entry.reactionId]));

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

  function openHistory() {
    try {
      setHistory(mergeHistory(history, parseHistory(localStorage.getItem(HISTORY_KEY))));
    } catch {
      setHistoryNotice("Saved history couldn't be read. Results from this visit are still available below.");
    }
    historyDialog.current?.showModal();
  }

  function restore(entry: SavedCrowd) {
    if (inFlight.current) return;
    setResult(entry);
    setDraft(entry.event);
    setFailure(null);
    setRestored(true);
    historyDialog.current?.close();
  }

  async function submit(event: string) {
    event = event.trim();
    if (inFlight.current || !event || Array.from(event).length > MAX_EVENT_LENGTH) return;
    inFlight.current = true;
    setPending(event);
    setFailure(null);
    const requestId = crypto.randomUUID();
    try {
      const response = await fetch("/api/react", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event, requestId }), signal: AbortSignal.timeout(20_000),
      });
      const data: unknown = await response.json();
      if (!response.ok) throw new Error(isRecord(data) && typeof data.error === "string"
        ? data.error : "The crowd couldn't finish reacting. Please try again.");
      const nextResult = parseCrowdResult(data, requestId, event);
      setPreviousResult(result);
      setResult(nextResult);
      setRestored(false);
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
      setFailure({ event, message: error instanceof Error && error.name === "Error"
        ? error.message : "The crowd couldn't finish reacting. Please try again." });
    } finally {
      inFlight.current = false;
      setPending(null);
    }
  }

  return (
    <main>
      <header className="masthead"><Link href="/" className="wordmark"><span aria-hidden="true">✳</span> 100 reactions</Link>
        <div className="masthead-actions"><span className="edition">A little experiment in perspective</span>
          <button type="button" className="history-button" onClick={openHistory} aria-haspopup="dialog" disabled={!!pending}>History <span aria-hidden="true">↗</span></button>
        </div>
      </header>
      <dialog ref={historyDialog} className="history-dialog" aria-labelledby="history-title" aria-describedby="history-description">
        <div className="history-heading"><div><p className="eyebrow">PREVIOUS PERSPECTIVES</p><h2 id="history-title">Your past crowds</h2></div>
          <button type="button" className="history-close" aria-label="Close history" onClick={() => historyDialog.current?.close()}>×</button>
        </div>
        <p id="history-description">Saved in this browser. Reopen a crowd without running it again.</p>
        {historyNotice && <p className="history-notice" role="alert">{historyNotice}</p>}
        {history.length === 0 ? <p className="history-empty">Your next crowd starts your history.</p> :
          <ol className="history-list">{history.map((entry) => <li key={entry.requestId}>
            <button type="button" className="history-entry" onClick={() => restore(entry)} aria-label={`Reopen: ${entry.event}`}>
              <time dateTime={entry.savedAt}>{new Date(entry.savedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</time>
              <span className="history-event">{entry.event}</span>
              <span className="history-preview"><span aria-hidden="true">{entry.reactions.slice(0, 6).map((r) => reactionById.get(r.reactionId)!.emoji).join(" ")}</span><span>100 reactions <span aria-hidden="true">↗</span></span></span>
            </button>
          </li>)}</ol>}
        <p className="history-footnote">History stays on this device. Clearing this site’s browser data removes it.</p>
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
          <div className="composer-bottom"><span id="event-hint" className={count > MAX_EVENT_LENGTH ? "limit-error" : "hint"}>{count > 800 ? `${count.toLocaleString()} / 1,000 characters` : "Real news. Wild hypotheticals. Anything that happens."}</span>
            <button className="submit" type="submit" disabled={!!pending || count === 0 || count > MAX_EVENT_LENGTH}>{pending ? "Reacting…" : "Show their reactions"}<span aria-hidden="true">↗</span></button>
          </div>
        </form>
        <div className="examples"><span>Or try</span>{examples.map((example) => <button key={example.label} type="button" onClick={() => { setDraft(example.event); textArea.current?.focus(); }}>{example.label}<span aria-hidden="true"> +</span></button>)}</div>
      </section>

      <section className="crowd-section" aria-labelledby="crowd-title">
        <div className="crowd-heading"><div><p className="eyebrow">THE CROWD</p><h2 id="crowd-title">100 people. All ears.</h2></div><span className="crowd-count"><span aria-hidden="true" className="dot" />100 perspectives</span></div>
        <div className="status" role="status" aria-live="polite">{pending ? "The crowd is reacting…" : restored ? "Saved reactions restored. No new run." : result ? "100 reactions ready. Hover or focus a person to see their perspective." : "Everyone’s waiting for your first event."}</div>
        {historyNotice && <p className="history-notice" role="alert">{historyNotice}</p>}
        {desktopBackup === "failed" && <p className="history-notice" role="alert">Desktop backup couldn’t update. This crowd is still available on the page.</p>}
        {pending && <p className="pending-event">Reacting to: “{pending}”</p>}
        {failure && <div className="error" role="alert"><div><strong>{failure.message}</strong><p>Event: “{failure.event}”</p></div><button type="button" disabled={!!pending} onClick={() => void submit(failure.event)}>Try this event again</button></div>}
        {result && <div className="event-result"><span>{pending || failure ? "PREVIOUS REACTIONS" : restored ? "FROM HISTORY" : "REACTING TO"}</span><p>“{result.event}”</p></div>}
        <div className={`crowd-grid ${pending ? "is-pending" : ""}`} aria-busy={!!pending}>
          {people.map((person, index) => {
            const reaction = reactionById.get(selected.get(person.id) ?? "neutral")!;
            const meaning = result ? reaction.meaning : "Awaiting an event";
            // Match the CSS column counts; keep the wave within 1,000 ms at every width.
            const rippleStyle = Object.fromEntries([10, 8, 5, 3].map((columns) => [
              `--delay-${columns}`,
              `${440 * (Math.floor(index / columns) + index % columns) / (Math.floor((people.length - 1) / columns) + columns - 1)}ms`,
            ])) as CSSProperties;
            return <article className="person" tabIndex={0} key={person.id} data-person-id={person.id}
              aria-label={`${person.role}: ${meaning}`} aria-describedby={`profile-${person.id}`}>
              <span key={`${result?.requestId ?? "initial"}-${person.id}`} className={`emoji ${result && !restored ? "revealed" : ""}`}
                style={rippleStyle} data-previous={reactionById.get(previous.get(person.id) ?? "neutral")!.emoji} aria-hidden="true">
                <span className="emoji-current">{reaction.emoji}</span>
              </span>
              <h3>{person.role}</h3>
              <div className="person-context" id={`profile-${person.id}`}><strong>{meaning}</strong><p>{person.profile}</p></div>
            </article>;
          })}
        </div>
      </section>
      <footer><span>Same world. Different points of view.</span><span>A fictional crowd, imagined with AI. Not a poll.</span></footer>
    </main>
  );
}
