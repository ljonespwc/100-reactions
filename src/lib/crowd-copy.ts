import copy from "@/data/crowd-copy.json";
import bios from "@/data/person-bios.json";
import { crowdData, type Person } from "./crowd";
import { crowdIdentity, type CrowdIdentity } from "./crowd-catalog";

// Presentation copy stays outside the versioned generation profiles and palette.
export const CROWD_COPY = copy;
export type CopyCrowdId = keyof typeof copy;
export function personBio(person: Person) {
  return (bios as Record<string, string>)[person.id] ?? person.profile;
}

export function crowdHeadlines(identity: CrowdIdentity) {
  const { crowdId } = crowdIdentity(identity);
  const { people, reactionById, illustrated } = crowdData(identity);
  const peopleById = new Map(people.map(person => [person.id, person]));
  return CROWD_COPY[crowdId as CopyCrowdId].challenges.flatMap(challenge => {
    const person = peopleById.get(challenge.personId);
    if (!person || !reactionById.has(challenge.reactionId)) return [];
    const role = person.role.toLowerCase();
    const subject = illustrated ? person.role : `${/^[aeiou]/.test(role) ? "an" : "a"} ${role}`;
    return [{ subject, verb: challenge.verb }];
  });
}
