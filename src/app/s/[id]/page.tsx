import { cache } from "react";
import type { Metadata } from "next";
import { readSharedCrowd } from "@/lib/share-store";
import { excerpt } from "@/lib/share-preview";
import SharedCrowd from "@/components/shared-crowd";
import MissingShare from "@/components/missing-share";

export const dynamic = "force-dynamic";
const load = cache(readSharedCrowd);
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params; const result = await load(id);
  if (!result) return { title: "Crowd not found — 100 Reactions", robots: { index: false, follow: false } };
  const title = excerpt(result.event), url = `https://100reactions.com/s/${id}`;
  const description = "One event. 100 fictional people. Explore their saved reactions, free and without signing in.";
  return { title: `${title} — 100 Reactions`, description, robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", siteName: "100 Reactions", url, images: [{ url: `${url}/image`, width: 1200, height: 630, alt: `Ten featured reactions to: ${title}` }] },
    twitter: { card: "summary_large_image", title, description, images: [`${url}/image`] } };
}
export default async function SharedPage({ params }: Props) {
  const { id } = await params; const result = await load(id);
  if (!result) return <MissingShare />;
  return <SharedCrowd result={result} sharePath={`/s/${id}`} />;
}
