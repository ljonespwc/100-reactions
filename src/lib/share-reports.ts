import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { isRecord } from "./crowd";
import { context, isHosted, rpc, service, trustedIp } from "./hosted";
import { RunError } from "./run-store";
import { SHARE_ID } from "./share-preview";

export const reportReasons = { abuse: "Hateful or abusive content", explicit: "Explicit or graphic content", personal: "Someone’s personal information", other: "Something else" };
export type ReportInput = { shareId: string; reason: keyof typeof reportReasons; detail: string };
export type ShareReport = { id: string; share_id: string; reason: string; detail: string; created_at: string; reviewed_at: string | null; event: string; disabled: boolean; player?: { displayName: string; avatar: string } };
const directory = join(process.cwd(), ".local", "reports");
export function eventHash(event: string) { return createHash("sha256").update(event.normalize("NFKC").replace(/\s+/g," ").trim().toLowerCase()).digest("hex"); }
export function parseReport(value: unknown): ReportInput {
  if (!isRecord(value) || Object.keys(value).some(k => !["shareId","reason","detail"].includes(k)) || typeof value.shareId !== "string" || !SHARE_ID.test(value.shareId) || typeof value.reason !== "string" || !Object.hasOwn(reportReasons,value.reason) || typeof value.detail !== "string" || [...value.detail].length > 500) throw new RunError("input", "Choose a reason and keep the note under 500 characters.",400);
  return { shareId:value.shareId, reason:value.reason as ReportInput["reason"], detail:value.detail.trim() };
}
export function isOwner(userId?: string) { return !!userId && !!process.env.APP_OWNER_ID && userId === process.env.APP_OWNER_ID; }
export async function requireOwner(request: Request) {
  if (!isHosted()) { if (process.env.NODE_ENV !== "development") throw new RunError("owner","Owner access required.",403); trustedIp(request); return; }
  const c = await context(request);
  if (!isOwner(c.user?.id)) throw new RunError("owner","Sign in with the owner account to review reports.",403);
}
export async function localBlocked(event: string, path = directory) {
  try { await readFile(join(path, `blocked-${eventHash(event)}`)); return true; }
  catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return false; throw e; }
}
export async function submitReport(input: ReportInput, reporter: string, event: string, path = directory) {
  if (isHosted()) {
    const { error } = await service().from("app_share_reports").upsert({share_id:input.shareId,reporter,reason:input.reason,detail:input.detail},{onConflict:"share_id,reporter",ignoreDuplicates:true});
    if (error) throw new Error("Report storage unavailable");
  } else {
    await mkdir(path,{recursive:true});
    const id = createHash("sha256").update(input.shareId+reporter).digest("hex");
    const row: ShareReport = {id,share_id:input.shareId,reason:input.reason,detail:input.detail,created_at:new Date().toISOString(),reviewed_at:null,event,disabled:false};
    try { await writeFile(join(path,`${id}.json`),JSON.stringify(row),{flag:"wx",mode:0o600}); }
    catch(e) { if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e; }
  }
}
export async function listReports(path = directory): Promise<ShareReport[]> {
  if (isHosted()) {
    const {data,error} = await service().from("app_share_reports").select("id,share_id,reason,detail,created_at,reviewed_at,app_shares(result,disabled_at)").is("reviewed_at",null).order("created_at").limit(100);
    if(error) throw new Error("Reports unavailable");
    return (data ?? []).map(r => { const s = r.app_shares as unknown as {result:{event:string};disabled_at:string|null}; return {id:r.id,share_id:r.share_id,reason:r.reason,detail:r.detail,created_at:r.created_at,reviewed_at:r.reviewed_at,event:s.result.event,disabled:!!s.disabled_at}; });
  }
  await mkdir(path,{recursive:true});
  const rows = await Promise.all((await readdir(path)).filter(f=>/^[a-f0-9]{64}\.json$/.test(f)).map(async f=>JSON.parse(await readFile(join(path,f),"utf8")) as ShareReport));
  return rows.filter(r=>!r.reviewed_at).sort((a,b)=>a.created_at.localeCompare(b.created_at)).slice(0,100);
}
export async function reviewReport(id: string, disable: boolean, path = directory) {
  if (isHosted()) { if(!await rpc("app_review_share",{p_report:id,p_disable:disable})) throw new RunError("missing","Report not found.",404); return; }
  if(!/^[a-f0-9]{64}$/.test(id)) throw new RunError("input","Invalid report.",400);
  const file=join(path,`${id}.json`); let row: ShareReport;
  try {row=JSON.parse(await readFile(file,"utf8"));} catch(e) {if((e as NodeJS.ErrnoException).code==="ENOENT") throw new RunError("missing","Report not found.",404); throw e;}
  if(disable) await writeFile(join(path,`blocked-${eventHash(row.event)}`),"disabled",{mode:0o600});
  row.reviewed_at=new Date().toISOString(); row.disabled=disable;
  const temp=join(path,`${randomUUID()}.tmp`); await writeFile(temp,JSON.stringify(row),{mode:0o600}); await rename(temp,file);
}
