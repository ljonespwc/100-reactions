"use client";
import { requestJson } from "@/lib/client-request";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ShareReport } from "@/lib/share-reports";
import { useAccount } from "./account";
export default function ReportReview() {
  const account = useAccount();
  return <ReviewBody key={`${account.enabled}:${account.user?.id ?? "anonymous"}`} />;
}
function ReviewBody() {
  const account = useAccount();
  const version = useRef({ value: 0 });
  const [reports, setReports] = useState<ShareReport[]>([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState("");
  const load = useCallback(async () => {
    const current = ++version.current.value;
    try {
      const data = await requestJson<{ reports: ShareReport[] }>("/api/admin/reports", {
        cache: "no-store", message: "Couldn’t load reports. Please try again.",
      });
      if (current !== version.current.value) return;
      setError("");
      setReports(data.reports);
      setReady(true);
    } catch (error) {
      if (current !== version.current.value) return;
      setReports([]);
      setReady(false);
      setError(error instanceof Error ? error.message : "Couldn’t load reports.");
    }
  }, [version]);
  // load only updates state after its network request; unmount invalidates stale replies.
  useEffect(() => {
    const lifetime = version.current;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    return () => { lifetime.value++; };
  }, [load]);
  async function review(id: string, action: "dismiss" | "disable") {
    setBusy(id);
    setError("");
    try {
      await requestJson("/api/admin/reports", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action }),
        message: "Couldn’t update this report. Please try again.",
      });
      await load();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy("");
    }
  }

  return <div className="collection-page report-review"><p className="eyebrow">OWNER REVIEW</p><h1>Reported reactions</h1><p>Disabling a reaction removes its public shares and leaderboard entries. Private history stays intact.</p>
    {error&&<p role="alert">{error}</p>}{account.enabled&&!account.user&&<button className="collection-cta" onClick={account.open}>Sign in</button>}
    <button className="account-text-button" onClick={()=>void load()}>Refresh reports</button>
    {ready&&!reports.length&&<p role="status">No reports waiting for review.</p>}
    {reports.map(r=><article key={r.id} className="report-card"><h2>{r.event}</h2>{r.player&&<p className="leaderboard-player"><span aria-hidden="true">{r.player.avatar}</span>{r.player.displayName}</p>}<p>{r.reason} · {new Date(r.created_at).toLocaleDateString()}</p>{r.detail&&<p>{r.detail}</p>}<a href={`/s/${r.share_id}`} target="_blank" rel="noopener noreferrer">View shared crowd</a><div className="share-actions"><button className="share-action secondary" disabled={!!busy} onClick={()=>void review(r.id,"dismiss")}>Dismiss report</button><button className="share-action" disabled={!!busy} onClick={()=>void review(r.id,"disable")}>Disable reaction</button></div></article>)}
  </div>;
}
