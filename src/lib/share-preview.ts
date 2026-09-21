import { isRecord, parseCrowdResult, parseSavedEvent, crowdData, type CrowdResult } from "./crowd";
import { resolveCrowd } from "./crowd-catalog";
import { reactionIntensity, scoreCrowd } from "./impact";

export const PREVIEW_WIDTH = 1200;
export const PREVIEW_HEIGHT = 630;
export const SHARE_ID = /^[a-f0-9]{32}$/;
export function parseShareResult(value: unknown): CrowdResult {
  if (!isRecord(value) || Object.keys(value).some(key => !["requestId", "event", "reactions", "crowdId", "crowdVersion"].includes(key))) throw new Error("Choose one completed crowd to share.");
  const { requestId, event } = parseSavedEvent(value);
  return parseCrowdResult(value, requestId, event);
}
export function excerpt(text: string, length = 115) {
  const chars = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text.replace(/\s+/g, " ").trim())].map(s => s.segment);
  if (chars.length <= length) return chars.join("");
  return chars.slice(0, length - 1).join("").trimEnd() + "…";
}
export function previewPeople(result: CrowdResult) {
  const valid = parseShareResult(result);
  const { people, reactionById } = crowdData(valid);
  // Start with the strongest and quietest responses, then prefer new groups
  // and meanings. Fixed roster stride breaks ties without cherry-picking roles.
  const candidates = people.map((_, i) => (i * 37) % people.length);
  const intensity = (index: number) => reactionIntensity(valid.reactions[index].reactionId, valid);
  const chosen: number[] = [];
  const strongest = [...candidates].sort((a, b) => intensity(b) - intensity(a))[0];
  chosen.push(strongest);
  chosen.push([...candidates].filter(i => i !== strongest).sort((a, b) => intensity(a) - intensity(b))[0]);
  while (chosen.length < Math.min(6, people.length)) {
    const ids = new Set(chosen.map(i => valid.reactions[i].reactionId));
    const groups = new Set(chosen.map(i => reactionById.get(valid.reactions[i].reactionId)!.group));
    const preference = (i: number) => {
      const reaction = reactionById.get(valid.reactions[i].reactionId)!;
      return (groups.has(reaction.group) ? 0 : 2) + (ids.has(reaction.id) ? 0 : 1);
    };
    const next = candidates.filter(i => !chosen.includes(i)).sort((a, b) => preference(b) - preference(a))[0];
    chosen.push(next);
  }
  return chosen.map(index => ({ person: people[index], reaction: reactionById.get(valid.reactions[index].reactionId)! }));
}
export function previewDetails(result: CrowdResult) {
  return { title: excerpt(result.event), event: result.event, totalPeople: crowdData(result).people.length, crowd: resolveCrowd(result).name, people: previewPeople(result), score: scoreCrowd(result).score };
}

// Shared line breaks keep browser downloads and social previews in agreement.
export function previewLines(text: string, units: number, maxLines: number) {
  const segments = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text.replace(/\s+/g, " ").trim())].map(s => s.segment);
  const lines: string[] = []; let line = "", used = 0;
  for (const char of segments) {
    const width = /[^\x00-\xff]/u.test(char) ? 1.7 : /[MW@]/.test(char) ? 1.5 : /[il .,:;'!]/.test(char) ? 0.5 : 1;
    if (used + width > units) {
      if (lines.length === maxLines - 1) { lines.push(line.trimEnd() + "…"); return lines; }
      const space = line.lastIndexOf(" ");
      if (space > line.length / 2) { const carry = line.slice(space + 1); lines.push(line.slice(0, space)); line = carry; used = carry.length; }
      else { lines.push(line); line = ""; used = 0; }
    }
    line += char; used += width;
  }
  if (line) lines.push(line.trim());
  return lines;
}

export function challengeTitle(score: number) {
  return `Can you ${score === 100 ? "match" : "beat"} ${score}?`;
}
export function challengeAction(score: number) {
  return `Try to ${score === 100 ? "match" : "beat"} ${score}`;
}
export function challengeShareText(result: CrowdResult) {
  const score = scoreCrowd(result).score;
  return `${challengeTitle(score)} Reaction score: ${score}/100.\n${result.event}\n${crowdData(result).people.length} people. One scenario. What would you say?`;
}
