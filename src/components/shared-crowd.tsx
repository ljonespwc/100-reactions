"use client";
import Link from "next/link";
import { useState } from "react";
import type { CrowdResult } from "@/lib/crowd";
import type { ViewMode } from "@/lib/views";
import CrowdExplorer from "./crowd-explorer";
import ReportShare from "./report-share";
import ShareReaction from "./share-reaction";

export default function SharedCrowd({ result, sharePath }: { result: CrowdResult; sharePath: string }) {
  const [mode, setMode] = useState<ViewMode>("people");
  return <div className="collection-page shared-page">
    <div className="entry-hero"><h1>{result.event}</h1></div>
    <CrowdExplorer idPrefix="shared" result={result} previousResult={null} pending={false} restored mode={mode} onMode={setMode} showSpotlight={false} historyButton={<ShareReaction result={result} mode={mode} pending={false} sharePath={sharePath} />}>{null}</CrowdExplorer>
    <ReportShare shareId={result.requestId} />
    <div className="shared-cta"><Link href="/" className="collection-cta">Try your own event <span aria-hidden="true">↗</span></Link></div>
  </div>;
}
