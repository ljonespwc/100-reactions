import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createElement as h } from "react";
import { ImageResponse } from "next/og";
import type { CrowdResult } from "./crowd";
import { previewDetails, previewLines } from "./share-preview";

// ImageResponse includes its text font in the deployment. The public picture
// accepts no uploaded pixels, external URLs, HTML or caller-provided role labels.
export async function renderPublicPreview(result: CrowdResult) {
  const details = previewDetails(result);
  const text = (value: string, left: number, top: number, size: number, width: number, align: "left" | "center" | "right" = "left", bold = false) => h("div", {
    key: `${left}:${top}`,
    style: { position: "absolute", left, top, width, fontSize: size, lineHeight: 1.2, textAlign: align, justifyContent: align === "right" ? "flex-end" : align === "center" ? "center" : "flex-start", display: "flex", fontWeight: bold ? 700 : 400 },
  }, value);
  const cards = await Promise.all(details.people.map(async ({ person, reaction }, i) => {
    const x = 32 + i % 5 * 229.6, y = 198 + Math.floor(i / 5) * 174;
    const emoji = await readFile(join(process.cwd(), "public", "emoji-preview", `${reaction.id}.png`));
    return h("div", { key: person.id, style: { position: "absolute", left: x, top: y, width: 217.6, height: 160, borderRadius: 15, background: "white", display: "flex" } },
      h("img", { src: `data:image/png;base64,${emoji.toString("base64")}`, width: 80, height: 80, style: { position: "absolute", left: 68.8, top: 8 } }),
      ...previewLines(person.role, 15, 2).map((line,j) => text(line, 4, 91+j*29,26,209.6,"center")),
    );
  }));
  const response = new ImageResponse(h("div", { style: { position: "relative", width: 1200, height: 630, display: "flex", background: "#f5f6ed", color: "#252923" } },
    text("100 reactions",32,24,26,300,"left",true),
    text(`Crowd Impact ${details.score} / 100`,700,25,24,468,"right"),
    ...previewLines(result.event,49,2).map((line,i)=>text(line,32,72+i*48,40,1136,"left",true)),
    ...cards,
    text("10 featured people · A fictional crowd, not a poll",32,561,22,650),
    text("See all 100 reactions →",790,559,24,378,"right",true),
    text("100reactions.com",900,591,18,268,"right"),
  ), { width:1200, height:630 });
  return Buffer.from(await response.arrayBuffer()).toString("base64");
}
