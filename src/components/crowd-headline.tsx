"use client";

import { useEffect, useState } from "react";
import { crowdHeadlines } from "@/lib/crowd-copy";
import type { CrowdIdentity } from "@/lib/crowd-catalog";

export default function CrowdHeadline({ crowd }: { crowd: CrowdIdentity }) {
  const [headlines] = useState(() => crowdHeadlines(crowd));
  const [index, setIndex] = useState(0);
  useEffect(() => {
    // Randomize only after hydration, once per crowd selection/page load.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIndex(Math.floor(Math.random() * headlines.length));
  }, [headlines]);
  const headline = headlines[index];
  return <h1 id="page-title" className="crowd-headline">Make {headline.subject} <span>{headline.verb}</span></h1>;
}
