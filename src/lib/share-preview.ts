import { isRecord, parseCrowdResult, parseSavedEvent, people, reactionById, type CrowdResult } from "./crowd";
import { scoreCrowd } from "./impact";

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
  // A fixed stride spreads roles across the roster. Prefer distinct reactions,
  // then fill remaining places; never invent or intensify a saved reaction.
  const candidates = people.map((_, i) => (i * 37) % people.length);
  const chosen = new Set<number>(), meanings = new Set<string>();
  for (const index of candidates) {
    const id = valid.reactions[index].reactionId;
    if (!meanings.has(id)) { chosen.add(index); meanings.add(id); }
    if (chosen.size === 10) break;
  }
  for (const index of candidates) { if (chosen.size === 10) break; chosen.add(index); }
  return [...chosen].sort((a, b) => a - b).map(index => ({ person: people[index], reaction: reactionById.get(valid.reactions[index].reactionId)! }));
}
export function previewDetails(result: CrowdResult) {
  return { title: excerpt(result.event), people: previewPeople(result), score: scoreCrowd(result).score };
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
