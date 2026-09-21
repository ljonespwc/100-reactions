import { cache } from "react";
import type { Metadata } from "next";
import { readSharedCrowd } from "@/lib/share-store";
import { excerpt, challengeTitle } from "@/lib/share-preview";
import { scoreCrowd } from "@/lib/impact";
import { resolveCrowd } from "@/lib/crowd-catalog";
import SharedCrowd from "@/components/shared-crowd";
import MissingShare from "@/components/missing-share";

export const dynamic = "force-dynamic";
const load = cache(readSharedCrowd);
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params; const result = await load(id);
  if (!result) return { title: "Crowd not found — 100 Reactions", robots: { index: false, follow: false } };
  const score = scoreCrowd(result).score;
  const title = `${challengeTitle(score)} Reaction score: ${score}/100`, url = `https://100reactions.com/s/${id}`;
  const description = `${excerpt(result.event, 220)} — ${resolveCrowd(result).name}. ${result.reactions.length} people. One scenario. What would you say?`;
  return { title: `${title} — 100 Reactions`, description, robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", siteName: "100 Reactions", url, images: [{ url: `${url}/image?v=challenge-1`, width: 1200, height: 630, alt: `${title}. Reactions to: ${excerpt(result.event)}` }] },
    twitter: { card: "summary_large_image", title, description, images: [`${url}/image?v=challenge-1`] } };
}
export default async function SharedPage({ params }: Props) {
  const { id } = await params; const result = await load(id);
  if (!result) return <MissingShare />;
  return <SharedCrowd result={result} sharePath={`/s/${id}`} />;
}
