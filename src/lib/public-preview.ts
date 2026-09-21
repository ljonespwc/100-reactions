import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createElement } from "react";
import { ImageResponse } from "next/og";
import { reactionImage, type CrowdResult } from "./crowd";
import { previewDetails, PREVIEW_WIDTH, PREVIEW_HEIGHT } from "./share-preview";
import ChallengeCard from "../components/challenge-card";

// Only validated snapshots and fixed palette assets reach the image renderer.
export async function renderPublicPreview(result: CrowdResult) {
  const details = previewDetails(result);
  const emojiSources = await Promise.all(details.people.map(async ({ person, reaction }) => {
    const bytes = await readFile(join(process.cwd(), "public", reactionImage(person, reaction).slice(1)));
    return `data:image/png;base64,${bytes.toString("base64")}`;
  }));
  const [regular, bold] = await Promise.all([400, 700].map(weight => readFile(join(process.cwd(), "public", "fonts", `inter-share-${weight}.ttf`))));
  const response = new ImageResponse(createElement(ChallengeCard, { details, emojiSources }), { width: PREVIEW_WIDTH, height: PREVIEW_HEIGHT, fonts: [{name: "Inter", data: regular, weight: 400}, {name: "Inter", data: bold, weight: 700}] });
  return Buffer.from(await response.arrayBuffer()).toString("base64");
}
