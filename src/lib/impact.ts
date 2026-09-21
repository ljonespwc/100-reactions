import weights from "@/data/impact-weights.json";
import { parseCrowdResult, crowdData, type CrowdResult } from "./crowd";

import famousWeights from "@/data/famous-people/impact-weights.json";
import { crowdIdentity, type CrowdIdentity } from "./crowd-catalog";

export const IMPACT_VERSION = weights.version;
export const IMPACT_TIERS = ["Quiet", "Mild", "Clear", "Strong", "Intense"] as const;
export function reactionIntensity(id: string, identity: CrowdIdentity = {}): number {
  const table = crowdIdentity(identity).crowdId === "famous-people" ? famousWeights.weights : weights.weights;
  const value = (table as Record<string, number>)[id];
  if (!Object.hasOwn(table, id) || !Number.isInteger(value) || value < 0 || value > 4) throw new Error("Unknown reaction intensity.");
  return value;
}

// Display metadata only: never sent to Jev or written into a saved crowd.
export function scoreCrowd(result: CrowdResult) {
  const valid = parseCrowdResult(result, result.requestId, result.event);
  const { reactions } = crowdData(valid);
  const counts = new Map<string, number>();
  for (const r of valid.reactions) counts.set(r.reactionId, (counts.get(r.reactionId) ?? 0) + 1);
  const distribution = [0, 0, 0, 0, 0];
  const breakdown = reactions.filter(r => counts.has(r.id)).map(r => {
    const intensity = reactionIntensity(r.id, valid), count = counts.get(r.id)!;
    distribution[intensity] += count;
    return { ...r, intensity, count, points: count * intensity };
  }).sort((a, b) => b.points - a.points || b.intensity - a.intensity || a.id.localeCompare(b.id));
  const points = breakdown.reduce((sum, r) => sum + r.points, 0);
  return { score: Math.round(points / (valid.reactions.length * 4) * 100), points, strong: distribution[3] + distribution[4], quiet: distribution[0], distribution, breakdown };
}
