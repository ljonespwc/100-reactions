"use client";
import { useLayoutEffect, useRef, useState } from "react";
import type { CrowdResult } from "@/lib/crowd";
import { previewDetails, PREVIEW_HEIGHT, PREVIEW_WIDTH } from "@/lib/share-preview";
import ChallengeCard from "./challenge-card";

export default function ChallengePreview({ result }: { result: CrowdResult }) {
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    const measure = () => setWidth(element.getBoundingClientRect().width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div className="share-preview challenge-preview" ref={frame} style={{ height: width * PREVIEW_HEIGHT / PREVIEW_WIDTH }}>
    <div style={{ transform: `scale(${width / PREVIEW_WIDTH})`, transformOrigin: "top left", width: PREVIEW_WIDTH }}>
      <ChallengeCard details={previewDetails(result)} />
    </div>
  </div>;
}
