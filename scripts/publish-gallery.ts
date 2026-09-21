import { crowdFingerprint } from "../src/lib/crowd-fingerprint";
// Explicit owner-only publication. Load .env.hosted.local; never browser History.
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { readGallery, GALLERY_PATH } from "../src/lib/gallery-store";

async function main() {
  const entries = await readGallery("local-loopback"); // Validates the full local store.
  const stored = JSON.parse(await readFile(GALLERY_PATH, "utf8")) as { catalog: string; entries: { id: string; visible: boolean }[] };
  const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data: existing, error: readError } = await db.from("app_gallery").select("id,result");
  if (readError) throw readError;
  for (const entry of entries) {
    const previous = existing.find(row => row.id === entry.id);
    // JSONB key order differs from JS; compare each canonical result field.
    if (previous && (previous.result.event !== entry.result.event || JSON.stringify(previous.result.reactions.map((r: {personId: string; reactionId: string}) => [r.personId,r.reactionId])) !== JSON.stringify(entry.result.reactions.map(r => [r.personId,r.reactionId])))) throw new Error("A published result cannot be replaced.");
    if (!previous) {
      const { error } = await db.from("app_gallery").insert({ id: entry.id, published_at: entry.publishedAt, position: stored.entries.findIndex(row => row.id === entry.id), result: entry.result, catalog: crowdFingerprint(entry.result), initial_claps: entry.claps });
      if (error) throw error;
    }
  }
  for (const [position, entry] of stored.entries.entries()) {
    const { error } = await db.from("app_gallery").update({ position, visible: entry.visible }).eq("id", entry.id);
    if (error) throw error;
  }
  console.log(`Published ${entries.length} curated crowds. Existing votes and private history were preserved.`);
}
main().catch(() => { console.error("Gallery publication failed. Inspect the local collection and hosted configuration before retrying."); process.exitCode = 1; });
