"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { type CrowdResult } from "@/lib/crowd";
import { type ViewMode } from "@/lib/views";
import { renderShareImage, type ShareSnapshot } from "@/lib/share-image";

type Preview = { file: File; url: string; width: number; height: number };

export default function ShareReaction({ result, mode, pending }: { result: CrowdResult; mode: ViewMode; pending: boolean }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const generation = useRef(0);
  const [snapshot, setSnapshot] = useState<ShareSnapshot | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [sharing, setSharing] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  async function prepare(value: ShareSnapshot) {
    const current = ++generation.current;
    setPreview(null); setFailed(false); setMessage("Preparing your image…");
    try {
      const image = await renderShareImage(value);
      if (current !== generation.current) return;
      const file = new File([image.blob], `100-reactions-${value.result.requestId}.png`, { type: "image/png" });
      setPreview({ file, url: URL.createObjectURL(file), width: image.width, height: image.height });
      setMessage("Ready. All 100 people are included.");
    } catch {
      if (current !== generation.current) return;
      setFailed(true); setMessage("The image couldn’t be prepared. Please try again.");
    }
  }
  function open() {
    const value = structuredClone({ result, mode });
    setSnapshot(value); dialog.current?.showModal(); void prepare(value);
  }
  async function share() {
    if (!preview) return;
    setSharing(true);
    try { await navigator.share({ files: [preview.file], title: "100 Reactions" }); setMessage("Image shared."); }
    catch (error) { setMessage(error instanceof Error && error.name === "AbortError" ? "Sharing cancelled. Your image is still ready." : "Sharing isn’t available right now. Use Save image instead."); }
    finally { setSharing(false); }
  }
  let canShare = false;
  try { canShare = !!preview && typeof navigator.share === "function" && !!navigator.canShare?.({ files: [preview.file] }); } catch { /* Download remains available. */ }

  return <>
    <button className="share-trigger" type="button" disabled={pending} onClick={open}>Share this reaction</button>
    <dialog ref={dialog} className="share-dialog" aria-labelledby={titleId} onClose={() => { generation.current++; setPreview(null); }}>
      <div className="history-heading"><div><p className="eyebrow">KEEP THE WHOLE CROWD</p><h2 id={titleId}>Share this reaction</h2></div><button className="history-close" type="button" aria-label="Close sharing" onClick={() => dialog.current?.close()}>×</button></div>
      <p className="share-status" role="status">{message}</p>
      {preview && <div className="share-preview"><Image unoptimized src={preview.url} width={preview.width} height={preview.height} alt={`All 100 reactions to: ${snapshot?.result.event}`} /></div>}
      <div className="share-actions">
        {preview && <a className="share-action" href={preview.url} download={preview.file.name} onClick={() => setMessage("Image download started.")}>Save image</a>}
        {canShare && <button className="share-action secondary" type="button" disabled={sharing} onClick={() => void share()}>{sharing ? "Sharing…" : "Share image"}</button>}
        {failed && snapshot && <button className="share-action" type="button" onClick={() => void prepare(snapshot)}>Try again</button>}
      </div>
    </dialog>
  </>;
}
