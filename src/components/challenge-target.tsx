"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { challengeAction } from "@/lib/share-preview";

export default function ChallengeTarget() {
  const raw = useSearchParams().get("beat");
  // A display-only target: never alters scoring, quotas, or saved results.
  if (!raw || !/^(?:[0-9]|[1-9][0-9]|100)$/.test(raw)) return null;
  const target = Number(raw);
  return <div className="challenge-target">
    <p><strong>{challengeAction(target)}</strong><span>Write your own scenario and see your reaction score.</span></p>
    <Link href="/" scroll={false}>Clear challenge</Link>
  </div>;
}
