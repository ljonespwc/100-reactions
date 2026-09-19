"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ShareReport } from "@/lib/share-reports";
import { useAccount } from "./account";
export default function ReportReview() {
  const account=useAccount();
  return <ReviewBody key={`${account.enabled}:${account.user?.id ?? "anonymous"}`} />;
}
function ReviewBody() {
  const account=useAccount();
  const version=useRef({ value: 0 });
  const [reports,setReports]=useState<ShareReport[]>([]),[error,setError]=useState(""),[ready,setReady]=useState(false),[busy,setBusy]=useState("");
  const load=useCallback(async()=>{
    const current=++version.current.value;
    try {const r=await fetch("/api/admin/reports",{cache:"no-store"});const d=await r.json();if(current!==version.current.value)return;if(!r.ok) throw new Error(d.error);setError("");setReports(d.reports);setReady(true);}
    catch(e){if(current===version.current.value){setReports([]);setReady(false);setError(e instanceof Error?e.message:"Couldn’t load reports.");}}
  },[version]);
  // load only updates state after its network request; unmount invalidates stale replies.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{const lifetime=version.current;void load();return()=>{lifetime.value++;};},[load]);
  async function review(id:string,action:"dismiss"|"disable") {
    setBusy(id);setError("");
    try {const r=await fetch("/api/admin/reports",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,action})});const d=await r.json();if(!r.ok) throw new Error(d.error);await load();}
    catch(e){setError(e instanceof Error?e.message:"Please try again.");}finally{setBusy("");}
  }
  return <div className="collection-page report-review"><p className="eyebrow">OWNER REVIEW</p><h1>Reported crowds</h1><p>Disabling a share removes its public page and preview. Private history stays intact.</p>
    {error&&<p role="alert">{error}</p>}{account.enabled&&!account.user&&<button className="collection-cta" onClick={account.open}>Sign in</button>}
    <button className="account-text-button" onClick={()=>void load()}>Refresh reports</button>
    {ready&&!reports.length&&<p role="status">No reports waiting for review.</p>}
    {reports.map(r=><article key={r.id} className="report-card"><h2>{r.event}</h2><p>{r.reason} · {new Date(r.created_at).toLocaleDateString()}</p>{r.detail&&<p>{r.detail}</p>}<a href={`/s/${r.share_id}`} target="_blank" rel="noopener noreferrer">View shared crowd</a><div className="share-actions"><button className="share-action secondary" disabled={!!busy} onClick={()=>void review(r.id,"dismiss")}>Dismiss report</button><button className="share-action" disabled={!!busy} onClick={()=>void review(r.id,"disable")}>Disable public share</button></div></article>)}
  </div>;
}
