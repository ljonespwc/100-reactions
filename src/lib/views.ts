import type { CrowdIdentity } from "./crowd-catalog";
import { crowdData, type CrowdResult } from "./crowd";

export type ViewMode = "people" | "groups";
export const GROUPS = ["Joy & excitement", "Warmth & support", "Curiosity & reflection", "Surprise & disbelief", "Worry & discomfort", "Sadness & hurt", "Anger & resistance", "Playfulness & mischief", "Neutral & disengaged", "Resolve & action"];
export const MAX_PINS = 10;
export const PINS_KEY = "100-reactions:spotlight:v1";

export function parsePins(raw: string | null, identity: CrowdIdentity = {}): string[] {
  const { people } = crowdData(identity);
  if (!raw) return [];
  const value = JSON.parse(raw);
  if (value.version !== 1 || !Array.isArray(value.ids)) throw new Error("Invalid pins");
  return [...new Set<string>(value.ids.filter((id: unknown) => typeof id === "string" && people.some((p) => p.id === id)))].slice(0, MAX_PINS);
}

export function crowdSections(result: CrowdResult | null, mode: ViewMode, identity: CrowdIdentity = {}) {
  const { people, reactionById } = crowdData(result ?? identity);
  const choices = new Map(result?.reactions.map((r) => [r.personId, r.reactionId]));
  const entries = people.map((person) => ({ person, reaction: reactionById.get(choices.get(person.id) ?? "neutral")! }));
  return mode === "groups" && result
    ? GROUPS.map((name) => ({ name, entries: entries.filter((entry) => entry.reaction.group === name) })).filter((s) => s.entries.length).sort((a, b) => b.entries.length - a.entries.length)
    : [{ name: "", entries }];
}
