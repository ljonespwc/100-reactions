"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { requestJson } from "@/lib/client-request";
import { PLAYER_AVATARS, parsePlayer, type Player } from "@/lib/player";
import { scoreCrowd } from "@/lib/impact";
import type { CrowdResult } from "@/lib/crowd";
import { useAccount } from "./account";
import CrowdLabel from "./crowd-label";

const PROFILE_KEY = "100-reactions-player-v1";
type EntryStatus = { eligible: boolean; state: string; player: Player | null };
export default function EnterLeaderboard({ result, pending }: { result: CrowdResult; pending: boolean }) {
  const { user } = useAccount();
  return <EntryForm key={`${result.requestId}:${user?.id ?? "guest"}`} result={result} pending={pending} signedIn={!!user} />;
}
function EntryForm({ result, pending, signedIn }: { result: CrowdResult; pending: boolean; signedIn: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const pickerId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const leaderboardUrl = `/leaderboard?sort=impact&entry=${encodeURIComponent(result.requestId)}`;
  const moreButton = useRef<HTMLButtonElement>(null);
  const busyRef = useRef(false);
  const [status, setStatus] = useState<EntryStatus | null>(null);
  const [player, setPlayer] = useState<Player>({ displayName: "", avatar: PLAYER_AVATARS[0] });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const initialAvatars: readonly string[] = PLAYER_AVATARS.slice(0, 12);
  const visibleAvatars = expanded ? PLAYER_AVATARS : initialAvatars.includes(player.avatar)
    ? initialAvatars : [...initialAvatars.slice(0, 11), player.avatar];
  useEffect(() => {
    if (!celebrating || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let burst: import("canvas-confetti").CreateTypes | undefined;
    const canvas = document.createElement("canvas");
    canvas.className = "leaderboard-confetti";
    canvas.setAttribute("aria-hidden", "true");
    // Let the modal close before the burst, so it isn't hidden behind it.
    const timer = setTimeout(() => {
      void import("canvas-confetti").then(async ({ default: confetti }) => {
        if (cancelled) return;
        document.body.append(canvas);
        burst = confetti.create(canvas, { resize: true, disableForReducedMotion: true });
        const rect = trigger.current?.getBoundingClientRect();
        const origin = { x: rect ? Math.max(0.15, Math.min(0.85, (rect.left + rect.width / 2) / innerWidth)) : 0.5,
          y: rect ? Math.max(0.3, Math.min(0.85, rect.top / innerHeight)) : 0.7 };
        // A punchy central burst with a wider, slower shower of colour.
        await Promise.all([
          burst({ origin, particleCount: 70, spread: 65, startVelocity: 48, ticks: 220 }),
          burst({ origin, particleCount: 60, spread: 110, startVelocity: 34, ticks: 220 }),
          burst({ origin, particleCount: 40, spread: 150, startVelocity: 24, ticks: 220, scalar: 1.2 }),
        ]);
      }).catch(() => { /* The optional celebration must never block a saved score. */ }).finally(() => {
        canvas.remove();
        if (!cancelled) setCelebrating(false);
      });
    }, 220);
    return () => { cancelled = true; clearTimeout(timer); burst?.reset(); canvas.remove(); };
  }, [celebrating]);
  async function open() {
    dialog.current?.showModal();
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true); setError(""); setStatus(null); setExpanded(false);
    try {
      const data = await requestJson<EntryStatus>(`/api/leaderboard?runId=${encodeURIComponent(result.requestId)}`, { cache: "no-store", message: "Couldn’t check this reaction. Please try again." });
      let saved = data.player;
      if (!signedIn) {
        try { saved = parsePlayer(JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "null")); }
        catch { /* A missing or unavailable browser preference never blocks entry. */ }
      }
      if (saved) setPlayer(saved);
      setStatus(data);
    } catch (error) { setError((error as Error).message); }
    finally { busyRef.current = false; setBusy(false); }
  }
  async function submit() {
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true); setError("");
    try {
      const valid = parsePlayer(player);
      await requestJson("/api/leaderboard", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "enter", runId: result.requestId, player: valid }), timeoutMs: 30_000,
        message: "Couldn’t enter the leaderboard. Please try again." });
      if (!signedIn) try { localStorage.setItem(PROFILE_KEY, JSON.stringify(valid)); } catch { /* Optional preference only. */ }
      setStatus({ eligible: true, state: "entered", player: valid });
      // Closing returns focus to the original trigger; keep that button mounted.
      const wasOpen = dialog.current?.open;
      dialog.current?.close();
      setSubmitted(true);
      setCelebrating(!!wasOpen);
    } catch (error) { setError((error as Error).message); }
    finally { busyRef.current = false; setBusy(false); }
  }
  return <>
    <div className="leaderboard-entry-control">
      <button ref={trigger} type="button" className="share-action secondary leaderboard-enter" disabled={pending} onClick={() => void open()}>{status?.state === "entered" ? "Score submitted!" : "Join the leaderboard"}</button>
      {submitted && <span className="leaderboard-success"><span className="sr-only" role="status">Score submitted!</span><Link href={leaderboardUrl}>View leaderboard</Link></span>}
    </div>
    <dialog ref={dialog} className="history-dialog leaderboard-dialog" aria-labelledby={title}>
      <div className="history-heading"><h2 id={title}>{status?.state === "entered" ? "Score submitted!" : "See how your score stacks up"}</h2><button type="button" className="history-close" aria-label="Close leaderboard entry" onClick={() => dialog.current?.close()}>×</button></div>
      <div className="leaderboard-entry-summary"><CrowdLabel result={result} /><p>{result.event}</p><strong>Reaction score {scoreCrowd(result).score}/100</strong></div>
      {error && <p role="alert">{error}</p>}
      {!status && (busy ? <p role="status">Checking your reaction…</p> : <button className="account-text-button" onClick={() => void open()}>Try again</button>)}
      {status?.state === "entered" ? <div className="share-actions"><Link className="collection-cta" href={leaderboardUrl} onClick={() => dialog.current?.close()}>View leaderboard</Link></div>
        : status?.state === "removed" ? <p>This entry was removed from the leaderboard.</p>
        : status && !status.eligible ? <p>This older reaction doesn’t have a verified run record, so it can’t enter the leaderboard. You can still view and share it.</p>
        : status && <form onSubmit={event => { event.preventDefault(); void submit(); }}>
          <label className="leaderboard-name">Display name<input value={player.displayName} onChange={event => setPlayer({ ...player, displayName: event.target.value })} maxLength={24} minLength={2} required autoComplete="nickname" disabled={busy} /></label>
          <fieldset className="avatar-picker" disabled={busy}><legend>Choose your emoji</legend><div id={pickerId} className={expanded ? "avatar-options is-expanded" : "avatar-options"}>{visibleAvatars.map(avatar => <button key={avatar} type="button" aria-label={`Avatar ${avatar}`} aria-pressed={player.avatar === avatar} onClick={() => { setPlayer({ ...player, avatar }); if (expanded) { setExpanded(false); moreButton.current?.focus(); } }}>{avatar}</button>)}</div><button ref={moreButton} type="button" className="avatar-more" aria-expanded={expanded} aria-controls={pickerId} onClick={() => setExpanded(!expanded)}>{expanded ? "Fewer emojis" : "More emojis"}</button></fieldset>
          <p className="leaderboard-consent">Your name, emoji, scenario and reactions will be public.</p>
          <button className="collection-cta" disabled={busy}>{busy ? "Posting…" : "Post my score"}</button>
        </form>}
    </dialog>
  </>;
}
