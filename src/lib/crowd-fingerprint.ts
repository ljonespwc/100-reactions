import { createHash } from "node:crypto";
import { crowdData } from "./crowd";
import { crowdIdentity, type CrowdIdentity } from "./crowd-catalog";

// Preserve existing Everyday people share URLs and file fingerprints exactly.
export function crowdFingerprint(identity: CrowdIdentity = {}) {
  const resolved = crowdIdentity(identity);
  const { people, reactions } = crowdData(resolved);
  const value = resolved.crowdId === "everyday-people" ? { people, reactions } : { ...resolved, people, reactions };
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}
