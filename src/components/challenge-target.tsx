"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { CROWDS, CROWD_PREFERENCE_KEY } from "@/lib/crowd-catalog";
import { challengeAction } from "@/lib/share-preview";

export default function ChallengeTarget({ onCrowd }: { onCrowd?: (id: string) => void }) {
  const params = useSearchParams();
  const raw = params.get("beat");
  const crowd = params.get("crowd");
  const initialized = useRef(false);
  useEffect(() => {
    // Shared challenges select their own crowd without rewriting the preference.
    if (crowd && CROWDS.some(entry => entry.id === crowd && entry.enabled)) {
      onCrowd?.(crowd);
    } else if (!initialized.current) {
      try {
        const saved = localStorage.getItem(CROWD_PREFERENCE_KEY);
        if (saved && CROWDS.some(entry => entry.id === saved && entry.enabled)) onCrowd?.(saved);
      } catch { /* Storage is optional; keep the normal default. */ }
    }
    initialized.current = true;
  }, [crowd, onCrowd]);
  // A display-only target: never alters scoring, quotas, or saved results.
  if (!raw || !/^(?:[0-9]|[1-9][0-9]|100)$/.test(raw)) return null;
  const target = Number(raw);
  return <div className="challenge-target">
    <p><strong>{challengeAction(target)}</strong><span>Write your own scenario and see your reaction score.</span></p>
    <Link href="/" scroll={false}>Clear challenge</Link>
  </div>;
}
