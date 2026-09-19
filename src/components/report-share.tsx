"use client";
import { requestJson } from "@/lib/client-request";
import { useId, useRef, useState } from "react";
const reasons = [["abuse","Hateful or abusive content"],["explicit","Explicit or graphic content"],["personal","Someone’s personal information"],["other","Something else"]];
export default function ReportShare({ shareId }: { shareId:string }) {
  const dialog=useRef<HTMLDialogElement>(null), title=useId();
  const [reason,setReason]=useState("abuse"), [detail,setDetail]=useState("");
  const [busy,setBusy]=useState(false), [sent,setSent]=useState(false), [error,setError]=useState("");
  async function submit() {
    setBusy(true); setError("");
    try {
      await requestJson("/api/reports", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shareId, reason, detail }),
        message: "Couldn’t send your report. Please try again.",
      });
      setSent(true);
    } catch(e) {setError(e instanceof Error?e.message:"Please try again.");} finally {setBusy(false);}
  }
  return <><button type="button" className="account-text-button report-trigger" onClick={()=>dialog.current?.showModal()}>Report this crowd</button>
    <dialog ref={dialog} className="history-dialog report-dialog" aria-labelledby={title}>
      <div className="history-heading"><h2 id={title}>Report this crowd</h2><button type="button" className="history-close" aria-label="Close report" onClick={()=>dialog.current?.close()}>×</button></div>
      {sent?<p role="status">Thanks. Your report is saved for review.</p>:<form onSubmit={e=>{e.preventDefault();void submit();}}>
        <p>Help us keep this playful. Reports are reviewed before anything is removed.</p>
        <label>Reason<select aria-label="Reason" value={reason} onChange={e=>setReason(e.target.value)}>{reasons.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
        <label>Anything else? <span>(optional)</span><textarea aria-label="Anything else? (optional)" value={detail} onChange={e=>setDetail(e.target.value)} maxLength={500} rows={3}/></label>
        {error&&<p role="alert">{error}</p>}<button className="collection-cta" disabled={busy}>{busy?"Sending…":"Send report"}</button>
      </form>}
    </dialog></>;
}
