import { type CrowdResult } from "./crowd";
import { crowdSections, type ViewMode } from "./views";
import { IMPACT_VERSION, scoreCrowd } from "./impact";

export type ShareSnapshot = { result: CrowdResult; mode: ViewMode };

function lines(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const output: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.match(/\S+\s*/gu) ?? []) {
      if (line && ctx.measureText(line + word.trimEnd()).width > width) { output.push(line.trimEnd()); line = ""; }
      for (const { segment } of new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word)) {
        if (line && ctx.measureText(line + segment).width > width) { output.push(line.trimEnd()); line = ""; }
        line += segment;
      }
    }
    output.push(line.trimEnd());
  }
  return output;
}

export async function renderShareImage(snapshot: ShareSnapshot) {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Image rendering unavailable");
  const width = 1600, margin = 64, gap = 12, columns = 10;
  const cardWidth = (width - margin * 2 - gap * (columns - 1)) / columns;
  ctx.font = "28px Arial";
  const eventLines = lines(ctx, snapshot.result.event, width - margin * 2 - 40);
  const eventHeight = eventLines.length * 38 + 40;
  const sections = crowdSections(snapshot.result, snapshot.mode);
  const impact = scoreCrowd(snapshot.result);
  const bodyHeight = sections.reduce((sum, s) => sum + (s.name ? 60 : 0) + Math.ceil(s.entries.length / columns) * 166 + 20, 0);
  canvas.width = width;
  canvas.height = 280 + eventHeight + bodyHeight + 90;
  ctx.fillStyle = "#f8f7f2"; ctx.fillRect(0, 0, width, canvas.height);
  ctx.fillStyle = "#252923"; ctx.font = "bold 40px Arial"; ctx.fillText("100 Reactions", margin, 78);
  ctx.font = "18px Arial"; ctx.fillStyle = "#72756c"; ctx.fillText("One event. One hundred different perspectives.", margin, 114);
  ctx.fillStyle = "#edf1df"; ctx.beginPath(); ctx.roundRect(margin, 140, width - margin * 2, eventHeight, 16); ctx.fill();
  ctx.fillStyle = "#252923"; ctx.font = "28px Arial";
  eventLines.forEach((line, i) => ctx.fillText(line, margin + 20, 179 + i * 38));
  let y = 160 + eventHeight;
  ctx.fillStyle = "#252923"; ctx.font = "bold 32px Arial";
  ctx.fillText(`Crowd Impact: ${impact.score} / 100`, margin, y + 32);
  ctx.font = "20px Arial"; ctx.fillStyle = "#626b56";
  ctx.fillText(`${impact.strong} strong reactions · ${impact.quiet} quiet`, margin, y + 65);
  ctx.font = "17px Arial";
  ctx.fillText(`Intensity, not approval · Scoring ${IMPACT_VERSION} · Fixed emoji weights, no extra AI`, margin, y + 94);
  y += 120;
  for (const section of sections) {
    if (section.name) {
      ctx.fillStyle = "#252923"; ctx.font = "bold 24px Arial";
      ctx.fillText(`${section.name} · ${section.entries.length}`, margin, y + 36); y += 60;
    }
    section.entries.forEach(({ person, reaction }, index) => {
      const x = margin + (index % columns) * (cardWidth + gap), top = y + Math.floor(index / columns) * 166;
      ctx.fillStyle = "#fffefb"; ctx.strokeStyle = "#e1e3d9";
      ctx.beginPath(); ctx.roundRect(x, top, cardWidth, 154, 14); ctx.fill(); ctx.stroke();
      ctx.textAlign = "center"; ctx.font = '52px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.fillStyle = "#252923"; ctx.fillText(reaction.emoji, x + cardWidth / 2, top + 68);
      ctx.font = "18px Arial";
      const roleLines = lines(ctx, person.role, cardWidth - 16);
      roleLines.forEach((line, i) => ctx.fillText(line, x + cardWidth / 2, top + 102 + i * 21));
      ctx.textAlign = "left";
    });
    y += Math.ceil(section.entries.length / columns) * 166 + 20;
  }
  ctx.font = "18px Arial"; ctx.fillStyle = "#72756c";
  ctx.fillText("A fictional crowd, imagined with AI. Not a poll.", margin, y + 36);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Image generation failed")), "image/png"));
  return { blob, width: canvas.width, height: canvas.height };
}
