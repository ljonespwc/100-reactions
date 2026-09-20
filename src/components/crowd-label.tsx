import { resolveCrowd, type CrowdIdentity } from "@/lib/crowd-catalog";

export default function CrowdLabel({ result }: { result?: CrowdIdentity | null }) {
  return <span className="crowd-label">Crowd: {resolveCrowd(result ?? {}).name}</span>;
}
