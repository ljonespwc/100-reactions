import { readFile } from "node:fs/promises";
import { parseHistory } from "../src/lib/history";
import { DESKTOP_BACKUP_PATH } from "../src/lib/desktop-backup";
import { curateGallery, readGallery } from "../src/lib/gallery-store";

async function main() {
const [command, value] = process.argv.slice(2);
if (command === "add" && value) {
  const entries = parseHistory(await readFile(DESKTOP_BACKUP_PATH, "utf8"));
  const saved = entries.find((e) => e.requestId === value);
  if (!saved) throw new Error("No matching crowd in the Desktop backup.");
  const { requestId, event, reactions } = saved;
  await curateGallery({ add: { requestId, event, reactions } });
} else if (command === "hide" && value) await curateGallery({ hide: value });
else if (command === "order" && value) await curateGallery({ order: value.split(",") });
else if (command !== "list") throw new Error("Usage: npm run gallery -- list | add RUN_ID | hide RUN_ID | order ID,ID,...");
for (const entry of await readGallery("local-loopback")) console.log(`${entry.id}  ${entry.claps} claps  ${entry.result.event}`);
}
void main().catch((error) => { console.error(error instanceof Error ? error.message : "Curation failed."); process.exitCode = 1; });
