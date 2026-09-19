// Explicit migration of already-public snapshots. Never reads private history.
import { readdir, readFile, writeFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { isHosted, service } from "../src/lib/hosted";
import { moderateEvent, MODERATION_VERSION } from "../src/lib/moderation";
import { eventHash } from "../src/lib/share-reports";
import { renderPublicPreview } from "../src/lib/public-preview";
import { parseShareResult } from "../src/lib/share-preview";
import { RunError } from "../src/lib/run-store";
async function main() {
  const path=join(process.cwd(),".local","shares");
  const hosted=isHosted();
  const {data,error}=hosted?await service().from("app_shares").select("id,result,disabled_at,moderation_version").is("moderation_version",null):{data:await Promise.all((await readdir(path)).filter(f=>/^[a-f0-9]{32}\.json$/.test(f)).map(async f=>JSON.parse(await readFile(join(path,f),"utf8")))),error:null};
  if(error) throw new Error("Could not read existing public shares");
  for(const row of data ?? []) {
    if(row.moderation_version===MODERATION_VERSION||row.disabled_at)continue;
    const result=parseShareResult(row.result); let disabled_at=null;
    try {await moderateEvent(result.event);} catch(e) {if(e instanceof RunError&&e.code==="content_blocked") disabled_at=new Date().toISOString();else throw e;}
    const changes={moderation_version:MODERATION_VERSION,event_hash:eventHash(result.event),disabled_at,preview_png:await renderPublicPreview(result)};
    if(hosted) {const {error}=await service().from("app_shares").update(changes).eq("id",row.id).is("disabled_at",null);if(error)throw new Error("Share migration failed");}
    else {const file=join(path,`${row.id}.json`);await writeFile(file+".migration",JSON.stringify({...row,...changes}),{mode:0o600});await rename(file+".migration",file);}
    console.log(`${row.id}: ${disabled_at?"disabled":"checked and preview rebuilt"}`);
  }
}
main().catch(()=>{console.error("Share migration stopped; retry after checking configuration. No private history was read.");process.exitCode=1;});
