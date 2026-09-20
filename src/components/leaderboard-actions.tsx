"use client";
import { useId, useRef, useState } from "react";
import { requestJson } from "@/lib/client-request";
import type { GalleryEntry } from "@/lib/gallery";
import { useAccount } from "./account";
import ReportShare from "./report-share";

export default function LeaderboardActions({ entry, onRemoved }: { entry: GalleryEntry; onRemoved: () => void }) {
  const account = useAccount();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const owner = account.user?.owner || account.ready && !account.enabled;
  async function remove() {
    setBusy(true); setError("");
    try {
      await requestJson("/api/leaderboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "remove", runId: entry.id }), message: "Couldn’t remove this entry. Please try again." });
      dialog.current?.close(); onRemoved();
    } catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }
  return <div className="leaderboard-entry-actions">
    {entry.leaderboard && <ReportShare shareId={entry.leaderboard.shareId} />}
    {owner && <><button className="account-text-button" onClick={() => { setError(""); dialog.current?.showModal(); }}>Remove from leaderboard</button>
      <dialog ref={dialog} className="history-dialog report-dialog" aria-labelledby={title}>
        <div className="history-heading"><h2 id={title}>Remove this entry?</h2><button className="history-close" aria-label="Close removal" onClick={() => dialog.current?.close()}>×</button></div>
        <p>It will leave the leaderboard. Private history and shared links stay available.</p>
        {error && <p role="alert">{error}</p>}
        <div className="share-actions"><button className="share-action secondary" disabled={busy} onClick={() => dialog.current?.close()}>Keep entry</button><button className="share-action" disabled={busy} onClick={() => void remove()}>{busy ? "Removing…" : "Remove entry"}</button></div>
      </dialog></>}
  </div>;
}
