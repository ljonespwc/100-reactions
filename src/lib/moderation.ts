import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from "obscenity";
import { RunError } from "./run-store";

export const MODERATION_VERSION = "2026-09-19-v1";
const matcher = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });
// Swearing alone is allowed. Normalize disguised words for the contextual check.
export function moderationText(text: string) {
  let end = 0, normalized = "";
  for (const match of matcher.getAllMatches(text, true)) {
    if (match.startIndex < end) continue;
    normalized += text.slice(end, match.startIndex) + (englishDataset.getPayloadWithPhraseMetadata(match).phraseMetadata?.originalWord ?? text.slice(match.startIndex, match.endIndex + 1));
    end = match.endIndex + 1;
  }
  return normalized + text.slice(end);
}
export const blockedCategories = ["hate", "hate/threatening", "harassment", "harassment/threatening", "sexual", "sexual/minors", "violence/graphic", "self-harm/instructions"] as const;
export async function moderateEvent(event: string, options: { signal?: AbortSignal; fetcher?: typeof fetch; apiKey?: string } = {}) {
  const key = options.apiKey ?? process.env.OPENAI_API_KEY;
  const unavailable = () => new RunError("moderation_unavailable", "The content check is temporarily unavailable. Please try again shortly.", 503);
  if (!key) throw unavailable();
  const normalized = moderationText(event);
  let payload;
  try {
    const response = await (options.fetcher ?? fetch)("https://api.openai.com/v1/moderations", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "omni-moderation-latest", input: normalized === event ? [event] : [event, normalized] }),
      signal: AbortSignal.any([AbortSignal.timeout(8000), ...(options.signal ? [options.signal] : [])]), cache: "no-store",
    });
    if (!response.ok) throw unavailable();
    payload = await response.json();
  } catch { throw unavailable(); }
  if (!Array.isArray(payload?.results) || payload.results.length !== (normalized === event ? 1 : 2)) throw unavailable();
  for (const result of payload.results) {
    if (!result?.categories || blockedCategories.some(c => typeof result.categories[c] !== "boolean")) throw unavailable();
    if (blockedCategories.some(c => result.categories[c])) throw new RunError("content_blocked", "Please reword this event. We allow satire and strong opinions, but not targeted abuse, explicit sexual content, or graphic harm.", 422);
  }
}
