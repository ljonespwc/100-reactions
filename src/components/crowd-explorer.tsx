"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { crowdData, type CrowdResult, type Person } from "@/lib/crowd";
import { crowdSections, parsePins, PINS_KEY, MAX_PINS, type ViewMode } from "@/lib/views";
import { crowdIdentity, type CrowdIdentity } from "@/lib/crowd-catalog";
import { personBio } from "@/lib/crowd-copy";
import ReactionFace from "./reaction-face";
import CrowdImpact from "./crowd-impact";

type Props = { crowd?: CrowdIdentity; sharePath?: string; gridInactive?: boolean; result: CrowdResult | null; previousResult: CrowdResult | null; pending: boolean; replayVersion?: number; onRevealStart?: (requestId: string) => void; mode: ViewMode; onMode: (mode: ViewMode) => void; historyButton: ReactNode; toolbarAction?: ReactNode; toolbarEnd?: ReactNode; children: ReactNode; showSpotlight?: boolean; impactPosition?: "above" | "below"; idPrefix?: string };

export default function CrowdExplorer(props: Props) {
  const { crowdId, crowdVersion } = crowdIdentity(props.result ?? props.crowd);
  return <Explorer key={`${crowdId}:${crowdVersion}`} {...props} />;
}

function Explorer({ crowd, sharePath, gridInactive = false, result, previousResult, pending, replayVersion = 0, onRevealStart, mode, onMode, historyButton, toolbarAction, toolbarEnd, children, showSpotlight = true, impactPosition = "above", idPrefix = "play" }: Props) {
  const { crowdId, crowdVersion } = crowdIdentity(result ?? crowd);
  const identity = { crowdId, crowdVersion };
  const { people, reactionById, illustrated } = crowdData(identity);
  const pinsKey = identity.crowdId === "everyday-people" ? PINS_KEY : `${PINS_KEY}:${identity.crowdId}:${identity.crowdVersion}`;
  const [personIndex, setPersonIndex] = useState(0);
  const [pins, setPins] = useState<string[]>([]);
  const [pinNotice, setPinNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const frontRow = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const positions = useRef(new Map<string, { x: number; y: number }>());
  const previousMode = useRef(mode);
  const [startedReveal, setStartedReveal] = useState("");
  const [startedFrontReveal, setStartedFrontReveal] = useState("");
  const [revealPresentation, setRevealPresentation] = useState({ key: "", settled: false });
  const resultId = result?.requestId;
  const revealKey = resultId ? `${resultId}:${replayVersion}` : "";
  if (revealPresentation.key !== revealKey) {
    setRevealPresentation({ key: revealKey, settled: false });
  }
  const selected = new Map(result?.reactions.map((r) => [r.personId, r.reactionId]));
  const previous = new Map(previousResult?.reactions.map((r) => [r.personId, r.reactionId]));
  const person = people[personIndex];
  const reaction = reactionById.get(selected.get(person.id) ?? "neutral")!;
  const othersWithReaction = result?.reactions.filter(r => r.personId !== person.id && r.reactionId === reaction.id).length ?? 0;

  useEffect(() => {
    if (!resultId || !grid.current) return;
    // Collection headers can put the grid below the fold. Hold the ripple
    // until it is visible, then play once for this result/history selection.
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setStartedReveal(revealKey);
      onRevealStart?.(resultId);
      observer.disconnect();
    });
    observer.observe(grid.current);
    return () => observer.disconnect();
  }, [resultId, revealKey, onRevealStart]);

  useEffect(() => {
    if (!resultId || !frontRow.current) return;
    // Pinned faces can be visible while the main grid is still below the fold.
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setStartedFrontReveal(revealKey);
      onRevealStart?.(resultId);
      observer.disconnect();
    });
    observer.observe(frontRow.current);
    return () => observer.disconnect();
  }, [resultId, revealKey, onRevealStart, pins.length]);

  useEffect(() => {
    // Hydrate browser-only preferences after the server's neutral first render.
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPins(parsePins(localStorage.getItem(pinsKey), { crowdId, crowdVersion }));
    } catch { setPinNotice("Your front row will work for this visit; saved pins couldn’t be read."); }
  }, [pinsKey, crowdId, crowdVersion]);

  useLayoutEffect(() => {
    const elements = Array.from(grid.current?.querySelectorAll<HTMLElement>(".person") ?? []);
    const next = new Map<string, { x: number; y: number }>();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animations: Animation[] = [];
    const movingGroups = mode !== previousMode.current || mode === "groups";
    // Read all positions before writing animation styles.
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      next.set(el.dataset.personId!, { x: rect.left + scrollX, y: rect.top + scrollY });
    }
    for (const el of elements) {
      const before = positions.current.get(el.dataset.personId!);
      const after = next.get(el.dataset.personId!)!;
      if (movingGroups && !reduced && before && (before.x !== after.x || before.y !== after.y)) {
        animations.push(el.animate([{ transform: `translate(${before.x - after.x}px, ${before.y - after.y}px)` }, { transform: "translate(0, 0)" }], { duration: 320, easing: "ease-out" }));
      }
    }
    positions.current = next;
    previousMode.current = mode;
    return () => animations.forEach((animation) => animation.cancel());
  }, [mode, result]);

  function openPerson(id: string, button: HTMLButtonElement) {
    opener.current = button;
    setPersonIndex(people.findIndex((p) => p.id === id));
    dialog.current?.showModal();
  }
  function navigate(delta: number) { setPersonIndex((index) => (index + delta + people.length) % people.length); }
  function changeMode(next: ViewMode) {
    if (next === mode) return;
    // Moving cards in the DOM can restart CSS animations. Settle this crowd's
    // faces before regrouping; a new result/history selection can still reveal.
    setRevealPresentation({ key: revealKey, settled: true });
    onMode(next);
  }
  function togglePin(id: string) {
    if (!pins.includes(id) && pins.length >= MAX_PINS) { setPinNotice("Unpin someone to add another."); return; }
    const next = pins.includes(id) ? pins.filter((p) => p !== id) : [...pins, id];
    setPins(next);
    try { localStorage.setItem(pinsKey, JSON.stringify({ version: 1, ids: next })); setPinNotice(""); }
    catch { setPinNotice("Your pins will last for this visit; browser storage isn’t available."); }
  }

  function tile(p: Person, index: number) {
    const r = reactionById.get(selected.get(p.id) ?? "neutral")!;
    const meaning = result ? r.meaning : "Awaiting an event";
    const rippleStyle = Object.fromEntries([10, 8, 5, 3].map((columns) => [
      `--delay-${columns}`, `${1600 * (Math.floor(index / columns) + index % columns) / (Math.floor((people.length - 1) / columns) + columns - 1)}ms`,
    ])) as CSSProperties;
    return <article className="person" key={p.id} data-person-id={p.id} aria-label={`${p.role}: ${meaning}`}>
      <button className="person-open" type="button" onClick={(event) => openPerson(p.id, event.currentTarget)} aria-label={`Meet ${p.role}`} aria-describedby={`${idPrefix}-profile-${p.id}`}>
        <span key={`${revealKey}-${p.id}`} className={`emoji ${result && !revealPresentation.settled ? "revealed" : ""}`} style={rippleStyle} data-previous={(reactionById.get(previous.get(p.id) ?? "neutral") ?? reactionById.get("neutral")!).emoji} aria-hidden="true"><span className="emoji-current"><ReactionFace person={p} reaction={r} /></span>{illustrated && <span className="portrait-previous"><ReactionFace person={p} reaction={reactionById.get(previous.get(p.id) ?? "neutral") ?? reactionById.get("neutral")!} /></span>}</span>
        <span className="person-role">{p.role}</span>
      </button>
      <div className="person-context" id={`${idPrefix}-profile-${p.id}`}>{illustrated ? <p className="person-bio">{personBio(p)}</p> : <><strong>{meaning}</strong><p>{p.profile}</p></>}</div>
    </article>;
  }

  return <>
    {result && idPrefix === "play" && showSpotlight && <CrowdImpact key={`compact-${result.requestId}`} compact result={result} pending={pending} sharePath={sharePath} canEnter />}
    {showSpotlight && pins.length > 0 && <section className="spotlight" aria-labelledby="spotlight-title">
      <div className="spotlight-heading"><div><h2 id="spotlight-title">Your front row</h2></div><span>{pins.length}/{MAX_PINS} pinned</span></div>
      <div ref={frontRow} className={`spotlight-grid${illustrated ? " spotlight-portraits" : ""}${startedFrontReveal !== revealKey ? " reveal-waiting" : ""}`} aria-busy={pending}>{pins.map((id, index) => {
        const p = people.find((entry) => entry.id === id)!;
        const r = reactionById.get(selected.get(id) ?? "neutral")!;
        const oldReaction = reactionById.get(previous.get(id) ?? "neutral") ?? reactionById.get("neutral")!;
        return <div className="spotlight-person" key={id}>
          <button className="spotlight-open" type="button" onClick={(event) => openPerson(id, event.currentTarget)} aria-label={`Meet ${p.role} in your front row`}><span key={`${revealKey}-${id}`} className={`spotlight-emoji emoji${result && !revealPresentation.settled ? " revealed" : ""}`} style={{ "--reveal-delay": `${index * 90}ms` } as CSSProperties} data-previous={oldReaction.emoji} aria-hidden="true"><span className="emoji-current"><ReactionFace person={p} reaction={r} /></span>{illustrated && <span className="portrait-previous"><ReactionFace person={p} reaction={oldReaction} /></span>}</span><strong>{p.role}</strong>{!illustrated && <span>{result ? r.meaning : "Awaiting an event"}</span>}</button>
          <button className="unpin" type="button" onClick={() => togglePin(id)} aria-label={`Unpin ${p.role}`}>Unpin</button>
        </div>;
      })}</div>
    </section>}
    <section className="crowd-section" aria-label={`${people.length} people`}>
      {historyButton && <div className="crowd-heading">{historyButton}</div>}
      {children}
      {result && impactPosition === "above" && <CrowdImpact key={result.requestId} result={result} pending={pending} sharePath={sharePath} canEnter={idPrefix === "play" && showSpotlight} />}
      <div className={idPrefix === "play" && showSpotlight ? "play-controls" : undefined}>
      <div className={`crowd-toolbar${toolbarAction ? " has-action" : ""}${toolbarEnd ? " has-end" : ""}`}><div className="view-switch" role="group" aria-label="Crowd ordering">
        <button type="button" aria-pressed={mode === "people"} onClick={() => changeMode("people")}>People order</button>
        <button type="button" aria-pressed={mode === "groups"} disabled={!result} onClick={() => changeMode("groups")}>Group reactions</button>
      </div>{toolbarAction && <div className="crowd-toolbar-action">{toolbarAction}</div>}{toolbarEnd && <div className="crowd-toolbar-end">{toolbarEnd}</div>}</div>
      </div>
      {showSpotlight && pins.length === 0 && <p className="pin-hint">Keep your favourites in view. Choose a person to pin them.</p>}
      <div ref={grid} inert={gridInactive} className={`crowd-grid ${illustrated ? "portrait-grid" : ""} ${gridInactive ? "is-inactive" : ""} ${mode === "groups" ? "is-grouped" : ""} ${pending ? "is-pending" : ""} ${startedReveal !== revealKey ? "reveal-waiting" : ""}`} aria-busy={pending}>
        {crowdSections(result, mode, identity).flatMap((section) => [
          ...(section.name ? [<h3 className="group-heading" key={section.name} data-group-count={section.entries.length}>{section.name}<span>{section.entries.length}</span></h3>] : []),
          ...section.entries.map(({ person: p }) => tile(p, people.findIndex((entry) => entry.id === p.id))),
        ])}
      </div>
      {result && impactPosition === "below" && <CrowdImpact key={result.requestId} result={result} pending={pending} sharePath={sharePath} canEnter={idPrefix === "play" && showSpotlight} />}
    </section>
    <dialog ref={dialog} className="person-dialog" aria-labelledby={`${idPrefix}-person-title`} onClose={() => {
      const target = opener.current;
      if (target?.isConnected) target.focus({ preventScroll: true });
      else grid.current?.querySelector<HTMLButtonElement>(`[data-person-id="${person.id}"] button`)?.focus({ preventScroll: true });
    }} onKeyDown={(event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); navigate(event.key === "ArrowLeft" ? -1 : 1); }
    }} onTouchStart={(event) => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }} onTouchEnd={(event) => {
      const start = touch.current; touch.current = null;
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.x, dy = event.changedTouches[0].clientY - start.y;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) navigate(dx < 0 ? 1 : -1);
    }}>
      <div className="history-heading person-heading"><h2 id={`${idPrefix}-person-title`} aria-live="polite">{person.role}</h2><button className="history-close" type="button" aria-label="Close person" onClick={() => dialog.current?.close()}>×</button></div>
      <div className="person-detail" aria-live="polite"><span className="detail-emoji" aria-hidden="true"><ReactionFace person={person} reaction={reaction} /></span>{illustrated ? <p className="person-profile">{personBio(person)}</p> : <><p className="person-meaning">{result ? reaction.meaning : "Awaiting an event"}</p><p className="person-profile">{person.profile}</p></>}
        {result && !illustrated && <p className="person-reaction-count">{othersWithReaction === 0 ? "No one else reacted this way." : `${othersWithReaction} ${othersWithReaction === 1 ? "other person" : "others"} reacted this way.`}</p>}
      </div>
      {showSpotlight && <button className="pin-button" type="button" aria-pressed={pins.includes(person.id)} onClick={() => togglePin(person.id)}>{pins.includes(person.id) ? "Unpin" : "Add to your front row"}</button>}
      {showSpotlight && pinNotice && <p className="pin-notice" role="status">{pinNotice}</p>}
      <div className="person-nav"><button type="button" onClick={() => navigate(-1)}>Previous</button><span>{personIndex + 1} of {people.length}</span><button type="button" onClick={() => navigate(1)}>Next</button></div>
    </dialog>
  </>;
}
