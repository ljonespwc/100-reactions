"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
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
  const busyRef = useRef(false);
  const [status, setStatus] = useState<EntryStatus | null>(null);
  const [player, setPlayer] = useState<Player>({ displayName: "", avatar: PLAYER_AVATARS[0] });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function open() {
    dialog.current?.showModal();
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true); setError(""); setStatus(null);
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
    } catch (error) { setError((error as Error).message); }
    finally { busyRef.current = false; setBusy(false); }
  }
  return <>
    <button type="button" className="share-action secondary leaderboard-enter" disabled={pending} onClick={() => void open()}>{status?.state === "entered" ? "Reaction entered" : "Enter the leaderboard"}</button>
    <dialog ref={dialog} className="history-dialog leaderboard-dialog" aria-labelledby={title}>
      <div className="history-heading"><h2 id={title}>{status?.state === "entered" ? "Reaction entered" : "Enter the leaderboard"}</h2><button type="button" className="history-close" aria-label="Close leaderboard entry" onClick={() => dialog.current?.close()}>×</button></div>
      <div className="leaderboard-entry-summary"><CrowdLabel result={result} /><p>{result.event}</p><strong>Reaction score {scoreCrowd(result).score}/100</strong></div>
      {error && <p role="alert">{error}</p>}
      {!status && (busy ? <p role="status">Checking your reaction…</p> : <button className="account-text-button" onClick={() => void open()}>Try again</button>)}
      {status?.state === "entered" ? <div className="share-actions"><Link className="collection-cta" href="/leaderboard?sort=impact" onClick={() => dialog.current?.close()}>View leaderboard</Link></div>
        : status?.state === "removed" ? <p>This entry was removed from the leaderboard.</p>
        : status && !status.eligible ? <p>This saved reaction can’t be verified for entry. Create a new reaction to join the leaderboard.</p>
        : status && <form onSubmit={event => { event.preventDefault(); void submit(); }}>
          <label className="leaderboard-name">Display name<input value={player.displayName} onChange={event => setPlayer({ ...player, displayName: event.target.value })} maxLength={24} minLength={2} required autoComplete="nickname" disabled={busy} /></label>
          <fieldset className="avatar-picker" disabled={busy}><legend>Choose your emoji</legend><div>{PLAYER_AVATARS.map(avatar => <button key={avatar} type="button" aria-label={`Avatar ${avatar}`} aria-pressed={player.avatar === avatar} onClick={() => setPlayer({ ...player, avatar })}>{avatar}</button>)}</div></fieldset>
          <p className="leaderboard-consent">Your name, emoji, scenario and reactions will be public.</p>
          <button className="collection-cta" disabled={busy}>{busy ? "Entering…" : "Enter the leaderboard"}</button>
        </form>}
    </dialog>
  </>;
}
