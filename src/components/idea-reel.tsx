"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

const ideas = [
  "Tomorrow at noon, every pet can say exactly one sentence. They’ve had years to prepare.",
  "Mondays are now optional. Anyone who shows up gets double pay, but has to do everyone else’s job.",
  "Every workplace must let a five-year-old run its Monday meeting. Their decisions are legally binding until lunch.",
  "Everyone can now teleport, but only to somewhere they’ve left an umbrella.",
  "Every group chat now displays a live count of people who have muted it. Including the family chat.",
  "Every front lawn must become a vegetable garden. Neighbours can help themselves, but must leave a recipe.",
  "Everyone receives a 30-second voice message from themselves ten years in the future. Most begin with a very long sigh.",
  "Anyone who calls a meeting must personally pay every attendee $20. Saying ‘quick question’ doubles the fee.",
  "Pigeons are now paid city employees. Their first job is handing out parking tickets, and they are extremely enthusiastic.",
  "Dating apps now write your bio using only your last ten internet searches. You can’t edit it.",
  "You get $100 every time you sincerely say ‘I was wrong.’ The person you’re saying it to gets a notification.",
  "Houseplants can now rate their owners out of five stars. The reviews appear on your front door.",
  "Everyone gets five years of retirement to use at any age. You have to choose by Friday.",
  "A red button appears in every neighbourhood. Pressing it grants one resident a wish and gives everyone else a minor inconvenience.",
  "Before you buy anything, your bank app shows how many hours you worked to afford it. A tiny violin plays for impulse purchases.",
  "Dogs get one vote each in the next city election. The leading candidate promises more parks, fewer vacuum cleaners, and dinner at 4.",
];

export default function IdeaReel({ onChoose, open, onOpenChange: setOpen }: { onChoose: (event: string) => void; open: boolean; onOpenChange: (open: boolean) => void }) {
  const trayId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const disclosure = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ index: 0, direction: 1 });
  const touch = useRef<{ x: number; y: number } | null>(null);
  const idea = ideas[position.index];
  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: MouseEvent) => {
      if (event.target instanceof Node && !disclosure.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("click", dismissOutside, true);
    return () => document.removeEventListener("click", dismissOutside, true);
  }, [open, setOpen]);
  function move(direction: number) {
    setPosition(current => ({ index: (current.index + direction + ideas.length) % ideas.length, direction }));
  }
  return <div ref={disclosure} className="idea-disclosure" onKeyDown={event => {
    if (event.key === "Escape" && open) { event.preventDefault(); setOpen(false); toggle.current?.focus(); }
  }}>
    <div className="idea-drawer" data-open={open}>
    <button ref={toggle} type="button" className="idea-tab" aria-expanded={open} aria-controls={trayId} onClick={() => setOpen(!open)}>
      Need some inspiration?
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <div className="idea-tray" inert={!open} aria-hidden={!open}>
    <div className="idea-tray-clip">
    <section id={trayId} className="idea-reel" aria-label="Scenario ideas">
    <div className="idea-reel-body">
      <div className="idea-reel-window" role="group" aria-label="Browse scenario ideas" tabIndex={0}
        onKeyDown={event => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); move(event.key === "ArrowDown" ? 1 : -1); }
        }}
        onTouchStart={event => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
        onTouchEnd={event => {
          const start = touch.current; touch.current = null;
          if (!start) return;
          const dx = event.changedTouches[0].clientX - start.x, dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dy) > 35 && Math.abs(dy) > Math.abs(dx) * 1.5) move(dy < 0 ? 1 : -1);
        }} onTouchCancel={() => { touch.current = null; }}>
        <div aria-live={open ? "polite" : "off"} aria-atomic="true"><p key={position.index} className="idea-reel-prompt" style={{ "--idea-enter": `${position.direction * 16}px` } as CSSProperties}>{idea}</p><span className="sr-only">Idea {position.index + 1} of {ideas.length}</span></div>
      </div>
      <div className="idea-reel-arrows">
        <button type="button" aria-label="Previous idea" onClick={() => move(-1)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg></button>
        <button type="button" aria-label="Next idea" onClick={() => move(1)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>
      </div>
    </div>
    <button className="idea-reel-choose" type="button" onClick={() => { setOpen(false); onChoose(idea); }}>Add to text box</button>
    </section>
    </div>
    </div>
    </div>
  </div>;
}
