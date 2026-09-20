"use client";
import CrowdLabel from "./crowd-label";
import { crowdIdentity } from "@/lib/crowd-catalog";
import { requestJson } from "@/lib/client-request";

import { useId, useRef, useState } from "react";
import type { CrowdResult } from "@/lib/crowd";
import { crowdSections } from "@/lib/views";
import { SHARE_ID } from "@/lib/share-preview";

export default function ShareReaction({ result, pending, sharePath }: { result: CrowdResult; pending: boolean; sharePath?: string }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const generation = useRef(0), busyRef = useRef(false);
  const published = useRef<{ key: string; url: string; localOnly: boolean } | null>(null);
  const [snapshot, setSnapshot] = useState<CrowdResult | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const [nativeShare, setNativeShare] = useState(false);
  function open() {
    const value = structuredClone({ ...crowdIdentity(result), requestId: result.requestId, event: result.event, reactions: result.reactions });
    generation.current++; setMessage("");
    setSnapshot(value); setUrl(""); setNativeShare(typeof navigator.share === "function");
    dialog.current?.showModal();
  }
  async function linkFor(value: CrowdResult) {
    if (sharePath && /^\/s\/[a-f0-9]{32}$/.test(sharePath)) return { url: new URL(sharePath, window.location.origin).href, localOnly: window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost" };
    const key = JSON.stringify(value);
    if (published.current?.key === key) return published.current;
    const data = await requestJson<{ url: string; localOnly: boolean }>("/api/shares", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ result: value }),
      timeoutMs: 30_000, message: "The link couldn’t be created. Please try again.",
    });
    const parsed = new URL(data.url);
    if (!SHARE_ID.test(parsed.pathname.slice(3)) || !parsed.pathname.startsWith("/s/") || (parsed.origin !== window.location.origin && parsed.origin !== "https://100reactions.com")) throw new Error("Unexpected share link.");
    published.current = { key, url: parsed.href, localOnly: data.localOnly === true };
    return published.current;
  }
  async function copyOrShare(action: "copy" | "share") {
    if (!snapshot || busyRef.current) return;
    busyRef.current = true; setBusy(true);
    const current = generation.current;
    try {
      const link = await linkFor(snapshot);
      if (current !== generation.current || !dialog.current?.open) return;
      setUrl("");
      if (action === "share" && typeof navigator.share === "function") {
        try { await navigator.share({ url: link.url, title: "100 Reactions", text: snapshot.event }); setMessage("Shared."); }
        catch (error) {
          if (error instanceof Error && error.name === "AbortError") setMessage("");
          else setMessage("Couldn’t open sharing. Try Copy link.");
        }
      } else {
        try { await navigator.clipboard.writeText(link.url); setMessage(link.localOnly ? "Local preview link copied. It only opens on this Mac." : "Link copied."); }
        catch { setUrl(link.url); setMessage("Select and copy your link below."); }
      }
    } catch (error) { if (current === generation.current) setMessage(error instanceof Error ? error.message : "Sharing failed. Please try again."); }
    finally { busyRef.current = false; setBusy(false); }
  }
  return <>
    <button className="share-trigger" type="button" disabled={pending} onClick={open}>Share this reaction</button>
    <dialog ref={dialog} className="share-dialog" aria-labelledby={titleId} onClose={() => { generation.current++; }}>
      <div className="history-heading"><div><h2 id={titleId}>Share this reaction</h2></div><button className="history-close" type="button" aria-label="Close sharing" onClick={() => dialog.current?.close()}>×</button></div>
      {snapshot && <div className="share-preview">
        <div className="share-preview-heading"><p className="share-event-label">WHAT HAPPENED</p><CrowdLabel result={snapshot} /></div>
        <p className="share-event">{snapshot.event}</p>
        <div className="share-people">{crowdSections(snapshot, "people")[0].entries.map(({ person, reaction }) => <div className="share-person" key={person.id}>
          <span className="share-emoji" role="img" aria-label={reaction.meaning}>{reaction.emoji}</span><span>{person.role}</span>
        </div>)}</div>
      </div>}
      <p className="share-consent">Anyone with the link can view this reaction.</p>
      <div className="share-actions">
        <button type="button" className="share-action" disabled={busy} onClick={() => void copyOrShare("copy")}>{busy ? "Preparing link…" : "Copy link"}</button>
        {nativeShare && <button type="button" className="share-action secondary" disabled={busy} onClick={() => void copyOrShare("share")}>Share</button>}
      </div>
      <p className={message ? "share-status" : "sr-only"} role="status">{message}</p>
      {url && <label className="share-link-label">Share link<input aria-label="Share link" readOnly value={url} onFocus={event => event.target.select()} /></label>}
    </dialog>
  </>;
}
