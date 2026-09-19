"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import type { CrowdResult } from "@/lib/crowd";
import type { ViewMode } from "@/lib/views";
import { renderShareImage, type ShareSnapshot } from "@/lib/share-image";
import { previewPeople, SHARE_ID } from "@/lib/share-preview";

type Preview = { file: File; url: string; width: number; height: number };
export default function ShareReaction({ result, mode, pending, sharePath }: { result: CrowdResult; mode: ViewMode; pending: boolean; sharePath?: string }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const generation = useRef(0), busyRef = useRef(false);
  const published = useRef<{ key: string; url: string; localOnly: boolean } | null>(null);
  const [snapshot, setSnapshot] = useState<ShareSnapshot | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const [nativeShare, setNativeShare] = useState(false);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  async function prepare(value: ShareSnapshot) {
    const current = ++generation.current;
    setPreview(null); setFailed(false); setMessage("Preparing your preview…");
    try {
      const image = await renderShareImage(value);
      if (current !== generation.current) return;
      const file = new File([image.blob], `100-reactions-preview-${value.result.requestId}.png`, { type: "image/png" });
      setPreview({ file, url: URL.createObjectURL(file), width: image.width, height: image.height });
      setMessage("Ten featured people. The link opens all 100.");
    } catch { if (current === generation.current) { setFailed(true); setMessage("The preview couldn’t be prepared. You can still copy a link."); } }
  }
  function open() {
    const value = structuredClone({ result: { requestId: result.requestId, event: result.event, reactions: result.reactions }, mode });
    setSnapshot(value); setUrl(""); setNativeShare(typeof navigator.share === "function");
    dialog.current?.showModal(); void prepare(value);
  }
  async function linkFor(value: ShareSnapshot) {
    if (sharePath && /^\/s\/[a-f0-9]{32}$/.test(sharePath)) return { url: new URL(sharePath, window.location.origin).href, localOnly: window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost" };
    const key = JSON.stringify(value.result);
    if (published.current?.key === key) return published.current;
    const image = preview?.file ?? (await renderShareImage(value)).blob;
    const previewPng = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(",")[1]); reader.onerror = () => reject(new Error("Preview unavailable. Please try again.")); reader.readAsDataURL(image);
    });
    const response = await fetch("/api/shares", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ result: value.result, previewPng }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "The link couldn’t be created. Please try again.");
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
      setUrl(link.url);
      if (action === "share" && typeof navigator.share === "function") {
        try { await navigator.share({ url: link.url, title: "100 Reactions", text: snapshot.result.event }); setMessage("Share sheet opened. Your link is ready."); }
        catch (error) {
          if (error instanceof Error && error.name === "AbortError") setMessage("Sharing cancelled. Your link is still ready.");
          else setMessage("Your link is ready. Tap Share again or copy it below.");
        }
      } else {
        try { await navigator.clipboard.writeText(link.url); setMessage(link.localOnly ? "Local preview link copied. It only opens on this Mac." : "Link copied. Anyone with it can explore this crowd."); }
        catch { setMessage("Your link is ready. Select and copy it below."); }
      }
    } catch (error) { if (current === generation.current) setMessage(error instanceof Error ? error.message : "Sharing failed. Please try again."); }
    finally { busyRef.current = false; setBusy(false); }
  }
  return <>
    <button className="share-trigger" type="button" disabled={pending} onClick={open}>Share this reaction</button>
    <dialog ref={dialog} className="share-dialog" aria-labelledby={titleId} onClose={() => { generation.current++; setPreview(null); }}>
      <div className="history-heading"><div><p className="eyebrow">TEN FACES. ONE HUNDRED PERSPECTIVES.</p><h2 id={titleId}>Share this reaction</h2></div><button className="history-close" type="button" aria-label="Close sharing" onClick={() => dialog.current?.close()}>×</button></div>
      <p className="share-status" role="status">{message}</p>
      {preview && <div className="share-preview"><Image unoptimized src={preview.url} width={preview.width} height={preview.height} alt={`Ten featured reactions to: ${snapshot?.result.event}. ${snapshot ? previewPeople(snapshot.result).map(({person, reaction}) => `${person.role}: ${reaction.meaning}`).join("; ") : ""}`} /></div>}
      <p className="share-consent">Copying or sharing a link makes this crowd viewable by anyone with the link. Your other history stays private. It won’t enter the Gallery or Leaderboard.</p>
      <div className="share-actions">
        <button type="button" className="share-action" disabled={busy} onClick={() => void copyOrShare("copy")}>{busy ? "Preparing link…" : "Copy link"}</button>
        {nativeShare && <button type="button" className="share-action secondary" disabled={busy} onClick={() => void copyOrShare("share")}>Share</button>}
        {preview && <a className="share-action secondary" href={preview.url} download={preview.file.name} onClick={() => setMessage("Preview image download started.")}>Save preview image</a>}
        {failed && snapshot && <button className="share-action secondary" type="button" onClick={() => void prepare(snapshot)}>Try again</button>}
      </div>
      {url && <label className="share-link-label">Share link<input aria-label="Share link" readOnly value={url} onFocus={event => event.target.select()} /></label>}
    </dialog>
  </>;
}
