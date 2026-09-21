import catalog from "../data/crowds.json";
export const CROWDS = catalog;

export const DEFAULT_CROWD = catalog.find(entry => entry.id === "everyday-people" && entry.version === 1)!;
export type CrowdIdentity = { crowdId?: string; crowdVersion?: number };

// Results saved before crowd identities were introduced belong to the original cast.
export function resolveCrowd(identity: { crowdId?: unknown; crowdVersion?: unknown } = {}) {
  if (identity.crowdId === undefined && identity.crowdVersion === undefined) return DEFAULT_CROWD;
  const crowd = catalog.find(entry => entry.id === identity.crowdId && entry.version === identity.crowdVersion);
  if (!crowd?.enabled) throw new Error("This crowd or crowd version is not available.");
  return crowd;
}

export function crowdIdentity(identity: { crowdId?: unknown; crowdVersion?: unknown } = {}) {
  const crowd = resolveCrowd(identity);
  return { crowdId: crowd.id, crowdVersion: crowd.version };
}
