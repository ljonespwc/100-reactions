import { apiFailure, assertOrigin, context, isHosted, privateHeaders, readJson, throttle } from "@/lib/hosted";
import { parseReport, submitReport } from "@/lib/share-reports";
import { readSharedCrowd } from "@/lib/share-store";
import { RunError } from "@/lib/run-store";
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    assertOrigin(request);
    const input = parseReport(await readJson(request,4096));
    let reporter = "local";
    if(isHosted()) {
      const c=await context(request); reporter=c.ip;
      await throttle(`reports:${c.ip}`,10,3600);
      if(c.user) await throttle(`reports-user:${c.user.id}`,10,3600);
      await throttle("reports-global",1000,86400);
    }
    const result=await readSharedCrowd(input.shareId);
    if(!result) throw new RunError("missing","This crowd is no longer available.",404);
    await submitReport(input,reporter,result.event);
    return Response.json({received:true},{headers:privateHeaders});
  } catch(error) {return apiFailure(error);}
}
