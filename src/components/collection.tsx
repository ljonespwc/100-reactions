"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { reactionById } from "@/lib/crowd";
import { parseGallery, rankGallery, type GalleryEntry } from "@/lib/gallery";
import type { ViewMode } from "@/lib/views";
import CrowdExplorer from "./crowd-explorer";
import ShareReaction from "./share-reaction";
import ClapButton from "./clap-button";
import { scoreCrowd } from "@/lib/impact";

function EmojiPreview({ entry }: { entry: GalleryEntry }) {
  return <div className="gallery-mosaic" aria-hidden="true">{entry.result.reactions.filter((_, i) => i % 5 === 0).map((r) => <span key={r.personId}>{reactionById.get(r.reactionId)!.emoji}</span>)}</div>;
}

export default function Collection({ mode }: { mode: "gallery" | "leaderboard" }) {
  const params = useSearchParams();
  const router = useRouter();
  const selectedId = params.get("entry");
  const [entries, setEntries] = useState<GalleryEntry[]>([]);
  const [rankIds, setRankIds] = useState<string[]>([]);
  const [status, setStatus] = useState("loading");
  const [view, setView] = useState<ViewMode>("people");
  const viewer = useRef<HTMLDivElement>(null);
  const galleryScroll = useRef(0);
  const wasViewing = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const ranked = mode === "leaderboard";
  const ordered = ranked ? rankIds.map((id) => entries.find((e) => e.id === id)!).filter(Boolean) : entries;
  const index = selectedId ? ordered.findIndex((e) => e.id === selectedId) : ranked ? 0 : -1;
  const entry = ordered[index];
  const detail = !!entry && (ranked || !!selectedId);
  const base = ranked ? "/leaderboard" : "/gallery";

  async function load(signal?: AbortSignal) {
    try {
      const response = await fetch("/api/gallery", { cache: "no-store", signal });
      if (!response.ok) throw new Error("The collection is taking a moment. Please try again.");
      const next = parseGallery(await response.json());
      if (signal?.aborted) return;
      setEntries(next); setRankIds(rankGallery(next).map((e) => e.id)); setStatus("ready");
    } catch (error) { if (!signal?.aborted) setStatus(error instanceof Error ? error.message : "The collection could not be loaded."); }
  }
  useEffect(() => {
    // State changes in load happen after the network response, not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    const controller = new AbortController(); void load(controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (detail) {
      viewer.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    } else if (wasViewing.current && mode === "gallery") window.scrollTo({ top: galleryScroll.current });
    wasViewing.current = detail;
  }, [detail, selectedId, mode]);

  function navigate(delta: number) {
    const target = ordered[index + delta];
    if (target) router.push(`${base}?entry=${encodeURIComponent(target.id)}`, { scroll: false });
  }
  function refresh() { setStatus("loading"); router.replace(base, { scroll: false }); void load(); }
  function onSaved(saved: GalleryEntry) {
    // Update counts in place; never reorder a visitor's current ranked browsing.
    setEntries((current) => current.map((e) => e.id === saved.id ? saved : e));
  }

  return <div className="collection-page">
    {!detail && <section className="collection-intro">
      <div><p className="eyebrow">{ranked ? "THE AUDIENCE FAVOURITES" : "PICKED BY LANCE"}</p><h1>{ranked ? <>A crowd worth <em>applauding.</em></> : <>A few things worth<br /><em>reacting to.</em></>}</h1><p className="collection-lede">{ranked ? "The most-applauded moments from the collection. Every clap counts." : "Strange possibilities. Everyday surprises. One hundred different ways to see them."}</p></div>
      <Link className="collection-cta" href={ranked ? "/gallery" : "/leaderboard"}>{ranked ? "Browse the Gallery" : "Explore the Leaderboard"}<span aria-hidden="true">↗</span></Link>
    </section>}
    {status === "loading" && <div className="collection-empty" role="status"><span className="collection-spinner" aria-hidden="true">✳</span><p>Gathering the crowd…</p></div>}
    {status !== "loading" && status !== "ready" && <div className="collection-empty" role="alert"><h2>A brief intermission.</h2><p>{status}</p><button className="collection-cta" onClick={refresh}>Try again</button></div>}
    {status === "ready" && !entries.length && !selectedId && <div className="collection-empty"><span aria-hidden="true">🌱</span><h2>The collection starts here.</h2><p>Selected crowds will appear here soon. In the meantime, make a little noise.</p><Link href="/" className="collection-cta">Create a crowd <span aria-hidden="true">↗</span></Link></div>}
    {status === "ready" && selectedId && !entry && <div className="collection-empty"><h2>This crowd has left the collection.</h2><p>Your own saved crowds are still in History.</p><Link className="collection-cta" href={base}>Back to {ranked ? "Leaderboard" : "Gallery"}</Link></div>}
    {status === "ready" && !ranked && !selectedId && entries.length > 0 && <>
      <div className="collection-caption"><span>{entries.length} moments · 100 perspectives each</span><span>A handpicked collection</span></div>
      <div className="gallery-cards">{entries.map((item, i) => <Link className="gallery-card" href={`/gallery?entry=${encodeURIComponent(item.id)}`} scroll={false} key={item.id} onClick={() => { galleryScroll.current = window.scrollY; }} aria-label={`Open crowd: ${item.result.event}`}>
        <div className="gallery-card-top"><span>NO. {String(i + 1).padStart(2, "0")}</span><span className="card-arrow" aria-hidden="true">↗</span></div>
        <h2>{item.result.event}</h2><EmojiPreview entry={item} />
        <p className="gallery-impact">Crowd Impact <strong>{scoreCrowd(item.result).score} / 100</strong></p>
        <div className="gallery-card-bottom"><span>Open crowd</span><span><span aria-hidden="true">👏</span> {item.claps.toLocaleString()}</span></div>
      </Link>)}</div>
    </>}
    {status === "ready" && detail && <div className="collection-viewer" ref={viewer} tabIndex={-1}>
      <div className="viewer-topline"><Link href="/gallery">← {ranked ? "Browse Gallery" : "Back to Gallery"}</Link><Link href="/">Back to my crowd</Link></div>
      <div className="rank-navigation" aria-label={ranked ? "Leaderboard navigation" : "Gallery navigation"}>
        <button type="button" onClick={() => navigate(-1)} disabled={index === 0} aria-label="Previous crowd"><span aria-hidden="true">←</span><span>Previous</span></button>
        <div><p className="eyebrow">{ranked ? "THE LEADERBOARD" : "FROM THE GALLERY"}</p><span className="rank-position">{ranked ? `#${index + 1}` : String(index + 1).padStart(2, "0")} <small>of {ordered.length}</small></span></div>
        <button type="button" onClick={() => navigate(1)} disabled={index === ordered.length - 1} aria-label="Next crowd"><span>Next</span><span aria-hidden="true">→</span></button>
      </div>
      <div className="entry-hero" key={entry.id} onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }} onTouchEnd={(e) => {
        const start = touch.current; touch.current = null; if (!start) return;
        const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 1.5) navigate(dx < 0 ? 1 : -1);
      }}>
        <span className="entry-kicker">ONE EVENT. A HUNDRED PERSPECTIVES.</span>
        <h1>{entry.result.event}</h1>
        <div className="entry-meta"><span><span aria-hidden="true">👏</span> {entry.claps.toLocaleString()} claps</span><span aria-hidden="true">·</span><span>Picked by Lance</span></div>
      </div>
      <div className="saved-crowd" key={`crowd-${entry.id}`}>
        <CrowdExplorer idPrefix="collection" showSpotlight={false} result={entry.result} previousResult={null} pending={false} restored mode={view} onMode={setView} historyButton={<ShareReaction result={entry.result} mode={view} pending={false} />}>{null}</CrowdExplorer>
      </div>
      <ClapButton key={`claps-${entry.id}`} entry={entry} onSaved={onSaved} />
      <div className="viewer-bottom"><Link href={ranked ? "/gallery" : "/leaderboard"}>{ranked ? "More in the Gallery" : "See the Leaderboard"} ↗</Link>{index < ordered.length - 1 && <button onClick={() => navigate(1)} type="button">Next crowd <span aria-hidden="true">→</span></button>}{ranked && <button className="refresh-ranks" type="button" onClick={refresh}>Refresh ranking</button>}</div>
    </div>}
  </div>;
}
