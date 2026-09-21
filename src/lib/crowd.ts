import { crowdIdentity, type CrowdIdentity } from "./crowd-catalog";
import peopleData from "@/data/people.json";
import reactionData from "@/data/reactions.json";
import famousPeople from "@/data/famous-people/people.json";
import famousPeopleV1 from "@/data/famous-people/people-v1.json";
import famousReactions from "@/data/famous-people/reactions.json";

export type Person = { id: string; role: string; profile: string; images?: Record<string, string> };
export type Reaction = { id: string; emoji: string; meaning: string; group: string };
export type PersonReaction = { personId: string; reactionId: string };
export type CrowdResult = CrowdIdentity & { requestId: string; event: string; reactions: PersonReaction[] };
export const people: Person[] = peopleData;
export const reactions: Reaction[] = reactionData;
export const reactionById = new Map(reactions.map((reaction) => [reaction.id, reaction]));
const everyday = { people, reactions, reactionById, illustrated: false };
const famous = { people: famousPeople as Person[], reactions: famousReactions as Reaction[], reactionById: new Map(famousReactions.map(r => [r.id, r])), illustrated: true };
const famousV1 = { ...famous, people: famousPeopleV1 as Person[] };
export function crowdData(identity: CrowdIdentity = {}) {
  const { crowdId, crowdVersion } = crowdIdentity(identity);
  if (crowdId === "famous-people") return crowdVersion === 1 ? famousV1 : famous;
  return everyday;
}
export function reactionImage(person: Person, reaction: Reaction) {
  return person.images?.[reaction.id] ?? `/emoji-preview/${reaction.id}.png`;
}
export const MAX_EVENT_LENGTH = 500;
const MAX_SAVED_EVENT_LENGTH = 1_000;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseSavedEvent(value: unknown): { requestId: string; event: string } {
  if (!isRecord(value) || typeof value.event !== "string" ||
      typeof value.requestId !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(value.requestId)) {
    throw new Error("Please send an event and a valid request ID.");
  }
  const event = value.event.trim();
  if (!event || Array.from(event).length > MAX_SAVED_EVENT_LENGTH) {
    throw new Error("Please write an event between 1 and 1,000 characters.");
  }
  return { requestId: value.requestId, event };
}

export function parseSubmission(value: unknown) {
  if (isRecord(value) && typeof value.event === "string" && Array.from(value.event.trim()).length > MAX_EVENT_LENGTH) throw new Error("Please write an event between 1 and 500 characters.");
  const submission = parseSavedEvent(value);
  if (Object.keys(value as object).some(key => !["event", "requestId", "crowdId", "crowdVersion"].includes(key))) throw new Error("Send only the event, request ID and crowd identity.");
  return { ...submission, ...crowdIdentity(value as Record<string, unknown>) };
}

export function parseCrowdResult(value: unknown, requestId: string, event: string): CrowdResult {
  const identity = crowdIdentity(isRecord(value) ? value : {});
  const { people, reactionById } = crowdData(identity);
  if (!isRecord(value) || value.requestId !== requestId || value.event !== event ||
      !Array.isArray(value.reactions) || value.reactions.length !== people.length) {
    throw new Error("The crowd returned an incomplete response. Please try again.");
  }
  const entries = new Map<string, string>();
  for (const entry of value.reactions) {
    if (!isRecord(entry) || typeof entry.personId !== "string" ||
        typeof entry.reactionId !== "string" || !reactionById.has(entry.reactionId) ||
        entries.has(entry.personId)) {
      throw new Error("The crowd returned an invalid response. Please try again.");
    }
    entries.set(entry.personId, entry.reactionId);
  }
  return { requestId, event, ...identity, reactions: people.map((person) => {
    const reactionId = entries.get(person.id);
    if (!reactionId) throw new Error("The crowd returned an incomplete response. Please try again.");
    return { personId: person.id, reactionId };
  }) };
}
