import { crowdFingerprint } from "./crowd-fingerprint";
import { mkdir, readFile, writeFile, rename, unlink, rmdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { isRecord, parseCrowdResult, type CrowdResult } from "./crowd";
import { CLAP_LIMIT, parseGallery, type GalleryEntry } from "./gallery";

export const GALLERY_PATH = join(process.cwd(), ".local", "gallery.json");
const catalog = crowdFingerprint();
type StoredEntry = { catalog?: string; id: string; publishedAt: string; result: CrowdResult; visible: boolean; leaderboard?: GalleryEntry["leaderboard"] };
type Store = { version: 1; catalog: string; secret: string; entries: StoredEntry[]; votes: Record<string, Record<string, string[]>> };

async function readStore(path: string): Promise<Store> {
  let value: unknown;
  try { value = JSON.parse(await readFile(path, "utf8")); }
  catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return { version: 1, catalog, secret: randomBytes(32).toString("hex"), entries: [], votes: {} };
    throw error;
  }
  if (!isRecord(value) || value.version !== 1 || value.catalog !== catalog || typeof value.secret !== "string" || !/^[a-f0-9]{64}$/.test(value.secret) || !Array.isArray(value.entries) || !isRecord(value.votes)) throw new Error("Gallery storage needs attention; existing data was kept.");
  parseGallery({ entries: value.entries.map((e) => ({ ...e, claps: 0, yourClaps: 0 })) });
  for (const entry of value.entries) if (typeof entry.visible !== "boolean") throw new Error("Invalid publication state.");
  for (const voters of Object.values(value.votes)) {
    if (!isRecord(voters)) throw new Error("Invalid clap storage.");
    for (const [key, actions] of Object.entries(voters)) {
      if (!/^[a-f0-9]{64}$/.test(key) || !Array.isArray(actions) || actions.length > CLAP_LIMIT || new Set(actions).size !== actions.length || actions.some((id) => typeof id !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(id))) throw new Error("Invalid clap storage.");
    }
  }
  for (const entry of value.entries) {
    if ((entry.catalog ?? catalog) !== crowdFingerprint(entry.result)) throw new Error("This saved crowd needs a catalog migration.");
  }
  return value as Store;
}

// A short filesystem lock serializes both dev-server votes and the curator CLI.
// Atomic replacement keeps concurrent readers on a complete old or new document.
async function updateStore<T>(path: string, change: (store: Store) => T): Promise<T> {
  await mkdir(dirname(path), { recursive: true });
  const lock = `${path}.lock`;
  let acquired = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    try { await mkdir(lock); acquired = true; break; }
    catch (error) { if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error; }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  if (!acquired) throw new Error("Gallery is busy. Please try again.");
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    const store = await readStore(path);
    const result = change(store);
    await writeFile(temporary, JSON.stringify(store, null, 2) + "\n", { mode: 0o600, flag: "wx" });
    await rename(temporary, path);
    return result;
  } finally {
    await unlink(temporary).catch(() => {});
    await rmdir(lock);
  }
}

function publicEntry(store: Store, entry: StoredEntry, identity: string): GalleryEntry {
  const key = createHmac("sha256", store.secret).update(identity).digest("hex");
  const votes = Object.hasOwn(store.votes, entry.id) ? store.votes[entry.id] : {};
  return { id: entry.id, publishedAt: entry.publishedAt, result: parseCrowdResult(entry.result, entry.id, entry.result.event),
    claps: Object.values(votes).reduce((sum, actions) => sum + actions.length, 0), yourClaps: votes[key]?.length ?? 0,
    ...(entry.leaderboard ? { leaderboard: entry.leaderboard } : {}) };
}

// The leaderboard uses its own file, but the same atomic storage and clap rules.
export async function localLeaderboardEntry(id: string, path: string) {
  return (await readStore(path)).entries.find(entry => entry.id === id) ?? null;
}
export async function publishLocalLeaderboard(result: CrowdResult, credit: NonNullable<GalleryEntry["leaderboard"]>, path: string) {
  return updateStore(path, store => {
    const previous = store.entries.find(entry => entry.id === result.requestId);
    if (previous) return previous.visible;
    const [entry] = parseGallery({ entries: [{ id: result.requestId, result, leaderboard: credit, publishedAt: new Date().toISOString(), claps: 0, yourClaps: 0 }] });
    store.entries.push({ ...entry, catalog: crowdFingerprint(result), visible: true });
    return true;
  });
}

export async function readGallery(identity: string, path = GALLERY_PATH) {
  const store = await readStore(path);
  return store.entries.filter((entry) => entry.visible).map((entry) => publicEntry(store, entry, identity));
}

export async function giveClap(entryId: string, actionId: string, identity: string, path = GALLERY_PATH) {
  if (!/^[a-zA-Z0-9-]{1,80}$/.test(actionId) || !/^[a-zA-Z0-9-]{1,80}$/.test(entryId)) throw new Error("Invalid clap.");
  return updateStore(path, (store) => {
    const entry = store.entries.find((entry) => entry.id === entryId && entry.visible);
    if (!entry) return null;
    const key = createHmac("sha256", store.secret).update(identity).digest("hex");
    const votes = Object.hasOwn(store.votes, entryId) ? store.votes[entryId] : (store.votes[entryId] = {});
    const actions = votes[key] ??= [];
    const duplicate = actions.includes(actionId);
    const accepted = duplicate || actions.length < CLAP_LIMIT;
    if (accepted && !duplicate) actions.push(actionId);
    return { ...publicEntry(store, entry, identity), accepted };
  });
}

export async function curateGallery(change: { add?: CrowdResult; hide?: string; order?: string[] }, path = GALLERY_PATH) {
  return updateStore(path, (store) => {
    if (change.add) {
      const [added] = parseGallery({ entries: [{ id: change.add.requestId, result: change.add, publishedAt: new Date().toISOString(), claps: 0, yourClaps: 0 }] });
      const existing = store.entries.find((e) => e.id === change.add!.requestId);
      if (existing) {
        if (JSON.stringify(parseCrowdResult(existing.result, existing.id, existing.result.event)) !== JSON.stringify(added.result)) throw new Error("A saved entry cannot change its reactions.");
        existing.visible = true;
      } else store.entries.push({ id: change.add.requestId, result: added.result, catalog: crowdFingerprint(added.result), publishedAt: added.publishedAt, visible: true });
    }
    if (change.hide) {
      const entry = store.entries.find((e) => e.id === change.hide);
      if (!entry) throw new Error("Unknown entry.");
      entry.visible = false;
    }
    if (change.order) {
      if (change.order.length !== store.entries.length || new Set(change.order).size !== store.entries.length || change.order.some((id) => !store.entries.some((e) => e.id === id))) throw new Error("Order must list every saved entry exactly once, including hidden entries.");
      store.entries = change.order.map((id) => store.entries.find((e) => e.id === id)!);
    }
    return store.entries.map(({ id, visible }) => ({ id, visible }));
  });
}
