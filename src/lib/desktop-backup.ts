import { readFile, writeFile, rename, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { people, reactions } from "./crowd";
import { mergeHistory, parseHistory, type SavedCrowd } from "./history";

export const DESKTOP_BACKUP_PATH = join(homedir(), "Desktop", "100-reactions-history.json");
let pending: Promise<unknown> = Promise.resolve();

export function backUpHistory(entries: SavedCrowd[], destination = DESKTOP_BACKUP_PATH): Promise<number> {
  const operation = pending.then(async () => {
    let existing: SavedCrowd[] = [];
    try {
      existing = parseHistory(await readFile(destination, "utf8"));
    } catch (error) {
      if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
    }
    const merged = mergeHistory(entries, existing);
    const temporary = `${destination}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporary, JSON.stringify({
        version: 1, updatedAt: new Date().toISOString(),
        people, palette: reactions, entries: merged,
      }, null, 2) + "\n", { mode: 0o600, flag: "wx" });
      await rename(temporary, destination);
    } finally {
      await unlink(temporary).catch(() => {});
    }
    return merged.length;
  });
  pending = operation.catch(() => {});
  return operation;
}
