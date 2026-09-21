import catalog from "../data/crowds.json";
// The picker offers current rosters; saved results can still resolve archived versions.
export const CROWDS = catalog.filter(entry => entry.current !== false);

export const CROWD_PREFERENCE_KEY = "100-reactions:preferred-crowd:v1";
export const DEFAULT_CROWD = CROWDS.find(entry => entry.id === "famous-people")!;
const LEGACY_CROWD = catalog.find(entry => entry.id === "everyday-people" && entry.version === 1)!;
export type CrowdIdentity = { crowdId?: string; crowdVersion?: number };

// Results saved before crowd identities were introduced belong to the original cast.
export function resolveCrowd(identity: { crowdId?: unknown; crowdVersion?: unknown } = {}) {
  if (identity.crowdId === undefined && identity.crowdVersion === undefined) return LEGACY_CROWD;
  const crowd = catalog.find(entry => entry.id === identity.crowdId && entry.version === identity.crowdVersion);
  if (!crowd?.enabled) throw new Error("This crowd or crowd version is not available.");
  return crowd;
}

export function crowdIdentity(identity: { crowdId?: unknown; crowdVersion?: unknown } = {}) {
  const crowd = resolveCrowd(identity);
  return { crowdId: crowd.id, crowdVersion: crowd.version };
}
