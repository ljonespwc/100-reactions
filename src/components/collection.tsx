"use client";
import { requestJson } from "@/lib/client-request";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { reactionById, type CrowdResult } from "@/lib/crowd";
import { parseGallery, rankGallery, type GalleryEntry, type LeaderboardRanking } from "@/lib/gallery";
import type { ViewMode } from "@/lib/views";
import CrowdExplorer from "./crowd-explorer";
import ShareReaction from "./share-reaction";
import ClapButton from "./clap-button";
import { scoreCrowd } from "@/lib/impact";
import { useAccount } from "./account";

function EmojiPreview({ entry }: { entry: GalleryEntry }) {
  return <div className="gallery-mosaic" aria-hidden="true">{entry.result.reactions.filter((_, i) => i % 5 === 0).map((r) => <span key={r.personId}>{reactionById.get(r.reactionId)!.emoji}</span>)}</div>;
}

function CrowdPager({ index, count, ranked, bottom = false, onNavigate }: {
  index: number; count: number; ranked: boolean; bottom?: boolean; onNavigate: (delta: number) => void;
}) {
  return <nav className="rank-navigation" aria-label={`${ranked ? "Leaderboard" : "Gallery"} navigation${bottom ? " after reactions" : ""}`}>
    <button type="button" onClick={() => onNavigate(-1)} disabled={index === 0} aria-label="Previous crowd"><span aria-hidden="true">←</span><span>Previous</span></button>
    <div><span className={bottom ? "pager-position" : "rank-position"}>{ranked ? `#${index + 1}` : String(index + 1).padStart(2, "0")} <small>of {count}</small></span></div>
    <button type="button" onClick={() => onNavigate(1)} disabled={index === count - 1} aria-label="Next crowd"><span>Next</span><span aria-hidden="true">→</span></button>
  </nav>;
}

export default function Collection({ mode }: { mode: "gallery" | "leaderboard" }) {
  const { user } = useAccount();
  const params = useSearchParams();
  const router = useRouter();
  const selectedId = params.get("entry");
  const ranking: LeaderboardRanking = params.get("sort") === "impact" ? "impact" : "claps";
  const [entries, setEntries] = useState<GalleryEntry[]>([]);
  const [rankingSnapshot, setRankingSnapshot] = useState<GalleryEntry[]>([]);
  const rankIds = useMemo(() => rankGallery(rankingSnapshot, ranking).map((e) => e.id), [rankingSnapshot, ranking]);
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
  const collectionUrl = ranked && ranking === "impact" ? `${base}?sort=impact` : base;
  const [crowdTransition, setCrowdTransition] = useState<{
    selectionId: string | null; current: CrowdResult | null; previous: CrowdResult | null;
  }>({ selectionId: null, current: null, previous: null });
  const selectionId = status === "ready" && detail ? entry.id : null;
  if (selectionId !== crowdTransition.selectionId) {
    // Adjust before rendering the new grid so no neutral frame is painted.
    // Retain the last crowd while browsing the list, refreshing or going back.
    setCrowdTransition({ selectionId,
      current: selectionId ? entry.result : crowdTransition.current,
      previous: crowdTransition.current,
    });
  }

  async function load(signal?: AbortSignal) {
    try {
      const data = await requestJson("/api/gallery", {
        cache: "no-store", signal, message: "The collection is taking a moment. Please try again.",
      });
      const next = parseGallery(data);
      if (signal?.aborted) return;
      setEntries(next); setRankingSnapshot(next); setStatus("ready");
    } catch (error) { if (!signal?.aborted) setStatus(error instanceof Error ? error.message : "The collection could not be loaded."); }
  }
  useEffect(() => {
    // State changes in load happen after the network response, not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    const controller = new AbortController(); void load(controller.signal);
    return () => controller.abort();
  }, [user?.id]);

  useEffect(() => {
    if (detail) {
      viewer.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    } else if (wasViewing.current && mode === "gallery") window.scrollTo({ top: galleryScroll.current });
    wasViewing.current = detail;
  }, [detail, selectedId, mode]);

  function navigate(delta: number) {
    const target = ordered[index + delta];
    if (target) router.push(`${collectionUrl}${collectionUrl.includes("?") ? "&" : "?"}entry=${encodeURIComponent(target.id)}`, { scroll: false });
  }
  function changeRanking(next: LeaderboardRanking) {
    if (next === ranking) return;
    setRankingSnapshot(entries);
    router.push(next === "impact" ? "/leaderboard?sort=impact" : "/leaderboard", { scroll: false });
  }
  function refresh() { setStatus("loading"); router.replace(collectionUrl, { scroll: false }); void load(); }
  function onSaved(saved: GalleryEntry) {
    // Update counts in place; never reorder a visitor's current ranked browsing.
    setEntries((current) => current.map((e) => e.id === saved.id ? saved : e));
  }

  return <div className="collection-page">
    {(ranked || !selectedId) && <header className="collection-intro">
      <h1>{ranked ? "Leaderboard" : "Gallery"}</h1>
    </header>}
    {!ranked && !selectedId && <nav className="collection-overview-actions viewer-destinations" aria-label="Collection destinations">
      <Link href="/leaderboard">Explore the Leaderboard</Link>
    </nav>}
    {status === "loading" && <div className="collection-empty" role="status"><span className="collection-spinner" aria-hidden="true">✳</span><p>Loading crowds…</p></div>}
    {status !== "loading" && status !== "ready" && <div className="collection-empty" role="alert"><h2>Couldn’t load crowds.</h2><p>{status}</p><button className="collection-cta" onClick={refresh}>Try again</button></div>}
    {status === "ready" && !entries.length && !selectedId && <div className="collection-empty"><span aria-hidden="true">🌱</span><h2>No crowds yet.</h2><Link href="/" className="collection-cta">Create a crowd <span aria-hidden="true">→</span></Link></div>}
    {status === "ready" && selectedId && !entry && <div className="collection-empty"><h2>This crowd has left the collection.</h2><Link className="collection-cta" href={collectionUrl}>Back to {ranked ? "Leaderboard" : "Gallery"}</Link></div>}
    {status === "ready" && !ranked && !selectedId && entries.length > 0 && <>
      <div className="collection-caption"><span>{entries.length} crowds</span><span>Picked by Lance</span></div>
      <div className="gallery-cards">{entries.map((item, i) => <Link className="gallery-card" href={`/gallery?entry=${encodeURIComponent(item.id)}`} scroll={false} key={item.id} onClick={() => { galleryScroll.current = window.scrollY; }} aria-label={`Open crowd: ${item.result.event}`}>
        <div className="gallery-card-top"><span>NO. {String(i + 1).padStart(2, "0")}</span><span className="card-arrow" aria-hidden="true">→</span></div>
        <h2>{item.result.event}</h2><EmojiPreview entry={item} />
        <p className="gallery-impact">Crowd Impact <strong>{scoreCrowd(item.result).score} / 100</strong></p>
        <div className="gallery-card-bottom"><span>Open crowd</span><span><span aria-hidden="true">👏</span> {item.claps.toLocaleString()}</span></div>
      </Link>)}</div>
    </>}
    {status === "ready" && detail && <div className="collection-viewer" ref={viewer} tabIndex={-1}>
      {!ranked && <header className="viewer-header">
        <nav className="viewer-destinations" aria-label="Collection destinations">
          <Link href="/gallery">Back to Gallery</Link>
          <Link href="/">Back to play</Link>
        </nav>
      </header>}
      <div className={`collection-controls${ranked ? " leaderboard-panel" : ""}`}>
        {ranked && <div className="leaderboard-controls">
          <div className="view-switch leaderboard-switch" role="group" aria-label="Leaderboard ranking">
            <button type="button" aria-pressed={ranking === "claps"} onClick={() => changeRanking("claps")}><span aria-hidden="true">👏</span> Most applauded</button>
            <button type="button" aria-pressed={ranking === "impact"} onClick={() => changeRanking("impact")}><span aria-hidden="true">⚡</span> Biggest reactions</button>
          </div>
          <nav className="rank-circle-navigation" aria-label="Leaderboard navigation">
            <button type="button" onClick={() => navigate(-1)} disabled={index === 0} aria-label="Previous crowd"><span aria-hidden="true">◀</span></button>
            <span className="rank-position" aria-label={`Rank ${index + 1}`}>#{index + 1}</span>
            <button type="button" onClick={() => navigate(1)} disabled={index === ordered.length - 1} aria-label="Next crowd"><span aria-hidden="true">▶</span></button>
          </nav>
          <ShareReaction key={entry.id} result={entry.result} mode={view} pending={false} />
        </div>}
        {!ranked && <CrowdPager index={index} count={ordered.length} ranked={ranked} onNavigate={navigate} />}
      </div>
      <div className={ranked ? "scenario-clap-row" : undefined}>
      <div className="entry-hero" key={entry.id} onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }} onTouchEnd={(e) => {
        const start = touch.current; touch.current = null; if (!start) return;
        const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 1.5) navigate(dx < 0 ? 1 : -1);
      }}>
        {ranked ? <h2 className="entry-title">{entry.result.event}</h2> : <h1 className="entry-title">{entry.result.event}</h1>}
        {!ranked && <div className="entry-meta"><span><span aria-hidden="true">👏</span> {entry.claps.toLocaleString()} claps</span><span><span aria-hidden="true">⚡</span> Crowd Impact {scoreCrowd(entry.result).score} / 100</span></div>}
      </div>
      {ranked && <ClapButton key={`claps-${entry.id}`} entry={entry} onSaved={onSaved} compact />}
      </div>
      <div className="saved-crowd" key={`crowd-${entry.id}`}>
        <CrowdExplorer impactPosition={ranked ? "below" : "above"} idPrefix="collection" showSpotlight={false} result={entry.result} previousResult={crowdTransition.previous} pending={false} mode={view} onMode={setView} historyButton={ranked ? null : <ShareReaction result={entry.result} mode={view} pending={false} />}>{null}</CrowdExplorer>
      </div>
      {!ranked && <ClapButton key={`claps-${entry.id}`} entry={entry} onSaved={onSaved} />}
      {!ranked && <div className="viewer-bottom"><CrowdPager index={index} count={ordered.length} ranked={ranked} bottom onNavigate={navigate} /></div>}
    </div>}
  </div>;
}
