"use client";
import { requestJson } from "@/lib/client-request";

import { useRef, useState } from "react";
import { CLAP_LIMIT, parseGallery, type GalleryEntry } from "@/lib/gallery";
import { scoreCrowd } from "@/lib/impact";

export default function ClapButton({ entry, onSaved, compact = false, leaderboard = false }: { leaderboard?: boolean; entry: GalleryEntry; onSaved: (entry: GalleryEntry) => void; compact?: boolean }) {
  const queue = useRef<string[]>([]);
  const running = useRef(false);
  const confirmed = useRef(entry.yourClaps);
  const [pending, setPending] = useState(0);
  const [error, setError] = useState("");
  const [pulse, setPulse] = useState(0);

  async function drain() {
    if (running.current) return;
    running.current = true; setError("");
    try {
      while (queue.current.length) {
        const actionId = queue.current[0];
        const data = await requestJson(leaderboard ? "/api/leaderboard" : "/api/gallery", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(leaderboard ? { action: "clap", runId: entry.id, actionId } : { entryId: entry.id, actionId }), timeoutMs: 8_000,
          message: "Couldn’t save your claps. Retry to finish saving them.",
        });
        const [saved] = parseGallery({ entries: [data] });
        if (saved.id !== entry.id) throw new Error("Unexpected crowd response.");
        confirmed.current = saved.yourClaps;
        queue.current.shift();
        if (saved.yourClaps >= CLAP_LIMIT) queue.current = [];
        setPending(queue.current.length);
        onSaved(saved);
      }
    } catch { setError("Couldn’t confirm your claps. Retry to finish saving them without counting twice."); }
    finally { running.current = false; }
  }
  function clap() {
    if (error || confirmed.current + queue.current.length >= CLAP_LIMIT) return;
    queue.current.push(crypto.randomUUID()); setPending(queue.current.length); setPulse((n) => n + 1);
    void drain();
  }
  const given = Math.min(CLAP_LIMIT, entry.yourClaps + pending);
  return <section className={`applause${compact ? " applause-compact" : ""}`} aria-labelledby={compact ? undefined : "applause-title"} aria-label={compact ? "Claps for this reaction" : undefined}>
    {!compact && <h2 id="applause-title">Give this crowd a hand</h2>}
    {compact && <div className="clap-reaction-score"><span>REACTION SCORE</span><div><strong>{scoreCrowd(entry.result).score}</strong><span>/100</span></div></div>}
    <div className="clap-control">
      <button className="clap-button" type="button" aria-label="Give a clap" disabled={given >= CLAP_LIMIT || !!error} onClick={clap}><span key={pulse} className={pulse ? "clap-hand is-clapping" : "clap-hand"} aria-hidden="true">👏</span></button>
      {pulse > 0 && <span key={pulse} className="clap-burst" aria-hidden="true">+1</span>}
    </div>
    <strong className="clap-total">{(entry.claps + pending).toLocaleString()} <span>claps</span></strong>
    {!compact && <div className="clap-meter" aria-hidden="true"><span style={{ width: `${given / CLAP_LIMIT * 100}%` }} /></div>}
    <p className={`clap-allowance${compact ? " sr-only" : ""}`} role="status">{`${given} / ${CLAP_LIMIT} claps given`}{pending > 0 && !error ? " · Saving…" : ""}</p>
    {error && <div className="clap-error" role="alert"><p>{error}</p><button type="button" onClick={() => void drain()}>Retry saving claps</button></div>}
  </section>;
}
