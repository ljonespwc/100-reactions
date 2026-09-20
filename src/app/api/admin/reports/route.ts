import { apiFailure, assertOrigin, privateHeaders, readJson } from "@/lib/hosted";
import { listReports, requireOwner, reviewReport } from "@/lib/share-reports";
import { isRecord } from "@/lib/crowd";
import { RunError } from "@/lib/run-store";
import { creditReportedEntries } from "@/lib/leaderboard-store";
export const runtime = "nodejs";
export async function GET(request: Request) {
  try { await requireOwner(request); return Response.json({reports:await creditReportedEntries(await listReports())},{headers:privateHeaders}); }
  catch(error) {return apiFailure(error);}
}
export async function POST(request: Request) {
  try {
    assertOrigin(request); await requireOwner(request);
    const input=await readJson(request,1024);
    if(!isRecord(input) || Object.keys(input).some(k=>!["id","action"].includes(k)) || typeof input.id!=="string" || !/^(?:[a-f0-9]{64}|[a-f0-9-]{36})$/.test(input.id) || !["dismiss","disable"].includes(String(input.action))) throw new RunError("input","Choose a report action.",400);
    await reviewReport(input.id,input.action==="disable");
    return Response.json({reviewed:true},{headers:privateHeaders});
  } catch(error) {return apiFailure(error);}
}
