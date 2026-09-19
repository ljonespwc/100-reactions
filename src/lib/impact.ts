import weights from "@/data/impact-weights.json";
import { parseCrowdResult, reactions, type CrowdResult } from "./crowd";

export const IMPACT_VERSION = weights.version;
export const IMPACT_TIERS = ["Quiet", "Mild", "Clear", "Strong", "Intense"] as const;
export function reactionIntensity(id: string): number {
  const value = (weights.weights as Record<string, number>)[id];
  if (!Object.hasOwn(weights.weights, id) || !Number.isInteger(value) || value < 0 || value > 4) throw new Error("Unknown reaction intensity.");
  return value;
}

// Display metadata only: never sent to Jev or written into a saved crowd.
export function scoreCrowd(result: CrowdResult) {
  const valid = parseCrowdResult(result, result.requestId, result.event);
  const counts = new Map<string, number>();
  for (const r of valid.reactions) counts.set(r.reactionId, (counts.get(r.reactionId) ?? 0) + 1);
  const distribution = [0, 0, 0, 0, 0];
  const breakdown = reactions.filter(r => counts.has(r.id)).map(r => {
    const intensity = reactionIntensity(r.id), count = counts.get(r.id)!;
    distribution[intensity] += count;
    return { ...r, intensity, count, points: count * intensity };
  }).sort((a, b) => b.points - a.points || b.intensity - a.intensity || a.id.localeCompare(b.id));
  const points = breakdown.reduce((sum, r) => sum + r.points, 0);
  return { score: Math.round(points / 4), points, strong: distribution[3] + distribution[4], quiet: distribution[0], distribution, breakdown };
}
