import { crowdFingerprint } from "./crowd-fingerprint";
import { createHmac } from "node:crypto";
import { mkdir, readFile, writeFile, link, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import type { CrowdResult } from "./crowd";
import { isHosted, service, rpc } from "./hosted";
import { parseShareResult, SHARE_ID } from "./share-preview";

import { MODERATION_VERSION } from "./moderation";
import { eventHash, localBlocked } from "./share-reports";
import { RunError } from "./run-store";

const directory = join(process.cwd(), ".local", "shares");
export function shareIdentity(result: CrowdResult, owner: string, secret: string) {
  const valid = parseShareResult(result);
  return createHmac("sha256", secret).update(JSON.stringify({ owner, catalog: crowdFingerprint(valid), event: valid.event, reactions: valid.reactions })).digest("hex").slice(0, 32);
}
export async function saveSharedCrowd(result: CrowdResult, owner: string, previewPng: string, path = directory) {
  const hosted = isHosted();
  if (!hosted && process.env.NODE_ENV !== "development") throw new Error("Sharing is unavailable.");
  const secret = hosted ? process.env.APP_SECRET : "local-preview-only";
  if (!secret || (hosted && secret.length < 32)) throw new Error("Sharing configuration unavailable.");
  const id = shareIdentity(result, owner, secret);
  if (!hosted && await localBlocked(result.event)) throw new RunError("removed", "This event is no longer available for public sharing.", 410);
  const catalog = crowdFingerprint(result);
  const row = { id, catalog, moderation_version: MODERATION_VERSION, event_hash: eventHash(result.event), preview_png: previewPng, result: { ...parseShareResult(result), requestId: id } };
  if (hosted) {
    const published = await rpc<boolean>("app_publish_share", { p_id:id,p_catalog:catalog,p_result:row.result,p_png:previewPng,p_version:MODERATION_VERSION,p_hash:row.event_hash });
    if (!published) throw new RunError("removed", "This event is no longer available for public sharing.", 410);
  } else {
    await mkdir(path, { recursive: true });
    const temp = join(path, `${id}.${randomUUID()}.tmp`);
    try {
      await writeFile(temp, JSON.stringify(row), { mode: 0o600, flag: "wx" });
      try { await link(temp, join(path, `${id}.json`)); }
      catch (error) { if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error; }
    } finally { await unlink(temp).catch(() => {}); }
  }
  return id;
}
export async function readSharedCrowd(id: string, path = directory): Promise<CrowdResult | null> {
  if (!SHARE_ID.test(id)) return null;
  let row;
  if (isHosted()) {
    const { data, error } = await service().from("app_shares").select("catalog,result,moderation_version,disabled_at").eq("id", id).maybeSingle();
    if (error) throw new Error("Shared crowd unavailable. Please try again.");
    row = data;
  } else {
    if (process.env.NODE_ENV !== "development") return null;
    try { row = JSON.parse(await readFile(join(path, `${id}.json`), "utf8")); }
    catch (error) { if (error instanceof Error && "code" in error && error.code === "ENOENT") return null; throw error; }
  }
  if (!row || row.disabled_at || row.moderation_version !== MODERATION_VERSION) return null;
  if (!isHosted() && await localBlocked(row.result.event)) return null;
  if (row.catalog !== crowdFingerprint(row.result)) throw new Error("This saved crowd needs a catalog migration.");
  const result = parseShareResult(row.result);
  if (result.requestId !== id) throw new Error("Invalid shared crowd.");
  return result;
}

export async function readSharedPreview(id: string, path = directory): Promise<string | null> {
  if (!SHARE_ID.test(id)) return null;
  if (isHosted()) {
    const { data, error } = await service().from("app_shares").select("preview_png").eq("id", id).is("disabled_at", null).eq("moderation_version", MODERATION_VERSION).maybeSingle();
    if (error) throw new Error("Shared preview unavailable.");
    return data?.preview_png ?? null;
  }
  if (process.env.NODE_ENV !== "development") return null;
  if (!await readSharedCrowd(id, path)) return null;
  try { return JSON.parse(await readFile(join(path, `${id}.json`), "utf8")).preview_png ?? null; }
  catch (error) { if (error instanceof Error && "code" in error && error.code === "ENOENT") return null; throw error; }
}
