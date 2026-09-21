import { reactionImage } from "@/lib/crowd";
import type { CSSProperties } from "react";
import { challengeTitle, previewDetails, previewLines, PREVIEW_HEIGHT, PREVIEW_WIDTH } from "@/lib/share-preview";

// One fixed-size composition for the browser preview and the server-rendered PNG.
export default function ChallengeCard({ details, emojiSources }: {
  details: ReturnType<typeof previewDetails>; emojiSources?: string[];
}) {
  let fontSize = 32;
  let lines = previewLines(details.event, 760 / (fontSize * .64), Infinity);
  while (lines.length * fontSize * 1.25 > 166 && fontSize > 8) {
    fontSize -= 1;
    lines = previewLines(details.event, 760 / (fontSize * .64), Infinity);
  }
  const box = (left: number, top: number, width: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", display: "flex", left, top, width, ...extra });
  return <div className="challenge-card" style={{ position: "relative", display: "flex", width: PREVIEW_WIDTH, height: PREVIEW_HEIGHT, flexShrink: 0, background: "#faf9f5", color: "#25352a", fontFamily: "Inter" }}>
    <div style={box(36, 28, 780, { fontSize: 52, fontWeight: 700, lineHeight: 1.15 })}>{challengeTitle(details.score)}</div>
    <div className="crowd-label" style={box(860, 35, 304, { padding: "10px 12px", justifyContent: "center", border: "1px solid #d6b74e", borderRadius: 9, background: "#fff3bf", color: "#665015", fontSize: 17, fontWeight: 700, lineHeight: 1.4, letterSpacing: 0, textTransform: "uppercase" })}>Crowd: {details.crowd}</div>
    <div style={box(36, 119, 256, { height: 222, background: "#d4e987", borderRadius: 22, alignItems: "center", justifyContent: "center", flexDirection: "column" })}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}><strong style={{ fontSize: 106, lineHeight: 1 }}>{details.score}</strong><span style={{ fontSize: 30 }}>/100</span></div>
      <div style={{ display: "flex", fontSize: 19, fontWeight: 700, marginTop: 16 }}>REACTION SCORE</div>
    </div>
    <div style={box(324, 116, 840, { height: 228, background: "#f0ebf8", borderRadius: 22 })}>
      <div className="share-event-label" style={box(24, 15, 770, { fontSize: 15, fontWeight: 700, letterSpacing: 1, margin: 0 })}>WHAT HAPPENED</div>
      <div className="share-event" style={box(24, 43, 792, { margin: 0, fontSize, lineHeight: 1.25, whiteSpace: "pre-wrap", flexDirection: "column", justifyContent: "center", height: 172 })}>
        {details.event}
      </div>
    </div>
    {details.people.map(({ person, reaction }, i) => <div key={person.id} className="share-person" style={box(36 + (6 - details.people.length) * 95 + i * 190, 365, 178, { height: 158, border: "1px solid #e1e0da", borderRadius: 16, background: "white", padding: 0, display: "flex", alignItems: "center", flexDirection: "column", gap: 0 })}>
      {/* Fixed palette assets keep the browser card and social image consistent. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={emojiSources?.[i] ?? reactionImage(person, reaction)} alt={reaction.meaning} width={72} height={72} style={{ marginTop: 12, ...(person.images ? { borderRadius: 10, border: "2px solid #e7e2d7" } : {}) }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 20, lineHeight: 1.2, fontWeight: 700, marginTop: 8, width: 166, textAlign: "center" }}>{previewLines(person.role, 15, 3).map((line, j) => <span key={j}>{line}{" "}</span>)}</div>
    </div>)}
    <div style={box(36, 545, 830, { fontSize: 18, lineHeight: 1.35, color: "#526052" })}>{details.people.length} of {details.totalPeople} people</div>
    <div style={box(36, 576, 830, { fontSize: 26, lineHeight: 1.35 })}>What would you say to get a stronger reaction?</div>
    <div style={box(904, 545, 260, { fontSize: 18, lineHeight: 1.35, color: "#526052", justifyContent: "flex-end" })}>See all {details.totalPeople} at</div>
    <div style={box(904, 576, 260, { fontSize: 26, lineHeight: 1.35, fontWeight: 700, color: "#25352a", justifyContent: "flex-end" })}>100reactions.com</div>
  </div>;
}
