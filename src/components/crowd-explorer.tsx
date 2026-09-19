"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { people, reactionById, type CrowdResult, type Person } from "@/lib/crowd";
import { crowdSections, parsePins, PINS_KEY, type ViewMode } from "@/lib/views";
import CrowdImpact from "./crowd-impact";
import { reactionIntensity } from "@/lib/impact";

type Props = { result: CrowdResult | null; previousResult: CrowdResult | null; pending: boolean; restored: boolean; mode: ViewMode; onMode: (mode: ViewMode) => void; historyButton: ReactNode; children: ReactNode; showSpotlight?: boolean; idPrefix?: string };

export default function CrowdExplorer({ result, previousResult, pending, restored, mode, onMode, historyButton, children, showSpotlight = true, idPrefix = "play" }: Props) {
  const [personIndex, setPersonIndex] = useState(0);
  const [pins, setPins] = useState<string[]>([]);
  const [pinNotice, setPinNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const positions = useRef(new Map<string, { x: number; y: number }>());
  const previousMode = useRef(mode);
  const selected = new Map(result?.reactions.map((r) => [r.personId, r.reactionId]));
  const previous = new Map(previousResult?.reactions.map((r) => [r.personId, r.reactionId]));
  const person = people[personIndex];
  const reaction = reactionById.get(selected.get(person.id) ?? "neutral")!;

  useEffect(() => {
    // Hydrate browser-only preferences after the server's neutral first render.
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPins(parsePins(localStorage.getItem(PINS_KEY)));
    } catch { setPinNotice("Spotlight will work for this visit; saved pins couldn’t be read."); }
  }, []);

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
  function togglePin(id: string) {
    if (!pins.includes(id) && pins.length === 5) { setPinNotice("Unpin someone to add another."); return; }
    const next = pins.includes(id) ? pins.filter((p) => p !== id) : [...pins, id];
    setPins(next);
    try { localStorage.setItem(PINS_KEY, JSON.stringify({ version: 1, ids: next })); setPinNotice(""); }
    catch { setPinNotice("Your pins will last for this visit; browser storage isn’t available."); }
  }

  function tile(p: Person, index: number) {
    const r = reactionById.get(selected.get(p.id) ?? "neutral")!;
    const meaning = result ? r.meaning : "Awaiting an event";
    const rippleStyle = Object.fromEntries([10, 8, 5, 3].map((columns) => [
      `--delay-${columns}`, `${440 * (Math.floor(index / columns) + index % columns) / (Math.floor(99 / columns) + columns - 1)}ms`,
    ])) as CSSProperties;
    return <article className="person" key={p.id} data-person-id={p.id} aria-label={`${p.role}: ${meaning}`}>
      <button className="person-open" type="button" onClick={(event) => openPerson(p.id, event.currentTarget)} aria-label={`Meet ${p.role}`} aria-describedby={`${idPrefix}-profile-${p.id}`}>
        <span key={`${result?.requestId ?? "initial"}-${p.id}`} className={`emoji ${result && !restored ? "revealed" : ""}`} style={rippleStyle} data-previous={reactionById.get(previous.get(p.id) ?? "neutral")!.emoji} aria-hidden="true"><span className="emoji-current">{r.emoji}</span></span>
        <span className="person-role">{p.role}</span>
      </button>
      <div className="person-context" id={`${idPrefix}-profile-${p.id}`}><strong>{meaning}</strong><p>{p.profile}</p></div>
    </article>;
  }

  return <>
    {showSpotlight && pins.length > 0 && <section className="spotlight" aria-labelledby="spotlight-title">
      <div className="spotlight-heading"><div><p className="eyebrow">YOUR FRONT ROW</p><h2 id="spotlight-title">Spotlight</h2></div><span>{pins.length} of 5 pinned</span></div>
      <div className="spotlight-grid">{pins.map((id) => {
        const p = people.find((entry) => entry.id === id)!;
        const r = reactionById.get(selected.get(id) ?? "neutral")!;
        return <div className="spotlight-person" key={id}>
          <button className="spotlight-open" type="button" onClick={(event) => openPerson(id, event.currentTarget)} aria-label={`Meet ${p.role} in Spotlight`}><span className="spotlight-emoji" aria-hidden="true">{r.emoji}</span><strong>{p.role}</strong><span>{result ? r.meaning : "Awaiting an event"}</span></button>
          <button className="unpin" type="button" onClick={() => togglePin(id)} aria-label={`Unpin ${p.role}`}>Unpin</button>
        </div>;
      })}</div>
    </section>}
    <section className="crowd-section" aria-labelledby={`${idPrefix}-crowd-title`}>
      <div className="crowd-heading"><div><p className="eyebrow">THE CROWD</p><h2 id={`${idPrefix}-crowd-title`}>100 people. All ears.</h2></div>{historyButton}</div>
      {children}
      {result && <CrowdImpact key={result.requestId} result={result} pending={pending} />}
      <div className="crowd-toolbar"><div className="view-switch" role="group" aria-label="Crowd ordering">
        <button type="button" aria-pressed={mode === "people"} onClick={() => onMode("people")}>People order</button>
        <button type="button" aria-pressed={mode === "groups"} disabled={!result} onClick={() => onMode("groups")}>Group reactions</button>
      </div><p>Tap someone to meet them{showSpotlight && pins.length === 0 ? " or add them to your spotlight" : ""}.</p></div>
      <div ref={grid} className={`crowd-grid ${mode === "groups" ? "is-grouped" : ""} ${pending ? "is-pending" : ""}`} aria-busy={pending}>
        {crowdSections(result, mode).flatMap((section) => [
          ...(section.name ? [<h3 className="group-heading" key={section.name} data-group-count={section.entries.length}>{section.name}<span>{section.entries.length}</span></h3>] : []),
          ...section.entries.map(({ person: p }) => tile(p, people.findIndex((entry) => entry.id === p.id))),
        ])}
      </div>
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
      <div className="history-heading"><p className="eyebrow">MEET THE PEOPLE</p><button className="history-close" type="button" aria-label="Close person" onClick={() => dialog.current?.close()}>×</button></div>
      <p className="person-event">{result ? `“${result.event}”` : "Awaiting your first event"}</p>
      <div className="person-detail" aria-live="polite"><span className="detail-emoji" aria-hidden="true">{reaction.emoji}</span><h2 id={`${idPrefix}-person-title`}>{person.role}</h2><p className="person-meaning">{result ? reaction.meaning : "Awaiting an event"}</p><p className="person-profile">{person.profile}</p></div>
      {result && <p className="person-impact">Reaction intensity: {reactionIntensity(reaction.id)} / 4</p>}
      {showSpotlight && <button className="pin-button" type="button" aria-pressed={pins.includes(person.id)} onClick={() => togglePin(person.id)}>{pins.includes(person.id) ? "Unpin from Spotlight" : "Pin to Spotlight"}</button>}
      {showSpotlight && pinNotice && <p className="pin-notice" role="status">{pinNotice}</p>}
      <div className="person-nav"><button type="button" onClick={() => navigate(-1)}>Previous</button><span>{personIndex + 1} of 100</span><button type="button" onClick={() => navigate(1)}>Next</button></div>
    </dialog>
  </>;
}
