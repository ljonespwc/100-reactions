import { mkdir, writeFile } from "node:fs/promises";
import { evaluateCrowd, JevError } from "../src/lib/jev";
import { reactionById, people } from "../src/lib/crowd";

// Explicit, paid opt-in: never runs as part of npm test or browser tests.
async function main() {
  const event = process.argv[2] ?? "Starting tomorrow, everyone gets a three-day weekend.";
  const started = performance.now();
  const result = await evaluateCrowd(event, { apiKey: process.env.TYPESAFE_API_KEY ?? "" });
  const counts: Record<string, number> = {};
  for (const r of result.reactions) counts[r.reactionId] = (counts[r.reactionId] ?? 0) + 1;
  const summary = {
    checkedAt: new Date().toISOString(), event, elapsedMs: Math.round(performance.now() - started),
    people: result.reactions.length, distinctReactions: Object.keys(counts).length,
    inputTokens: result.inputTokens,
    estimatedInputCostUsd: result.inputTokens === null ? null : result.inputTokens / 1_000_000 * 0.042,
    models: result.models, counts,
    reactions: result.reactions.map((r) => ({ ...r, role: people.find((p) => p.id === r.personId)?.role, emoji: reactionById.get(r.reactionId)?.emoji })),
  };
  await mkdir("work", { recursive: true });
  await writeFile("work/live-jev-result.json", JSON.stringify(summary, null, 2) + "\n");
  const { reactions: entries, ...compact } = summary;
  console.log(JSON.stringify({ ...compact, examples: entries.slice(0, 10) }, null, 2));
}
main().catch((error) => {
  console.error(error instanceof JevError ? error.message : "Live test failed. No credential details have been printed.");
  process.exitCode = 1;
});
