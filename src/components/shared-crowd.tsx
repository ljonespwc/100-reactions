"use client";
import { resolveCrowd } from "@/lib/crowd-catalog";
import Link from "next/link";
import { useState } from "react";
import type { CrowdResult } from "@/lib/crowd";
import type { ViewMode } from "@/lib/views";
import CrowdExplorer from "./crowd-explorer";
import CrowdLabel from "./crowd-label";
import { scoreCrowd } from "@/lib/impact";
import ReportShare from "./report-share";

export default function SharedCrowd({ result, sharePath }: { result: CrowdResult; sharePath: string }) {
  const score = scoreCrowd(result).score;
  const [mode, setMode] = useState<ViewMode>("people");
  return <div className="collection-page shared-page">
    <div className="entry-hero"><CrowdLabel result={result} /><h1>{result.event}</h1></div>
    <CrowdExplorer sharePath={sharePath} impactPosition="below" idPrefix="shared" result={result} previousResult={null} pending={false} mode={mode} onMode={setMode} showSpotlight={false} historyButton={null} toolbarAction={<Link href={`/?beat=${score}&crowd=${resolveCrowd(result).id}`} className="collection-cta shared-challenge-button" aria-label={`Reaction score ${score}. Try to ${score === 100 ? "match" : "beat"} it`}><span className="challenge-button-score">REACTION SCORE <strong>{score}</strong></span><span className="challenge-button-invitation">Try to {score === 100 ? "match" : "beat"} it</span></Link>}>{null}</CrowdExplorer>
    <div className="shared-crowd-actions"><ReportShare shareId={result.requestId} /></div>
  </div>;
}
