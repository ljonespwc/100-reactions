import type { CrowdResult } from "./crowd";
import type { ViewMode } from "./views";
import { PREVIEW_WIDTH, PREVIEW_HEIGHT, previewDetails, previewLines } from "./share-preview";

export type ShareSnapshot = { result: CrowdResult; mode: ViewMode };
export async function renderShareImage(snapshot: ShareSnapshot) {
  await document.fonts.ready;
  const details = previewDetails(snapshot.result);
  const canvas = document.createElement("canvas"); canvas.width = PREVIEW_WIDTH; canvas.height = PREVIEW_HEIGHT;
  const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Image rendering unavailable");
  ctx.fillStyle = "#f5f6ed"; ctx.fillRect(0, 0, 1200, 630);
  ctx.fillStyle = "#252923"; ctx.font = "bold 26px Arial"; ctx.fillText("100 reactions", 32, 49);
  ctx.textAlign = "right"; ctx.font = "24px Arial"; ctx.fillText(`Reaction score ${details.score}/100`, 1168, 49); ctx.textAlign = "left";
  ctx.font = "bold 40px Arial";
  previewLines(snapshot.result.event, 49, 2).forEach((line, i) => ctx.fillText(line, 32, 110 + 48 * i));
  details.people.forEach(({ person, reaction }, index) => {
    const x = 32 + (index % 5) * 229.6, y = 198 + Math.floor(index / 5) * 174;
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.roundRect(x, y, 217.6, 160, 15); ctx.fill();
    ctx.textAlign = "center"; ctx.font = '60px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.fillText(reaction.emoji, x + 108.8, y + 72);
    ctx.fillStyle = "#252923"; ctx.font = "26px Arial"; ctx.textAlign = "center";
    previewLines(person.role, 15, 2).forEach((line, i) => ctx.fillText(line, x + 108.8, y + 115 + 29 * i));
    ctx.textAlign = "left";
  });
  ctx.font = "22px Arial"; ctx.fillStyle = "#59614e"; ctx.fillText("10 featured people · A fictional crowd, not a poll", 32, 582);
  ctx.fillStyle = "#252923"; ctx.textAlign = "right"; ctx.font = "bold 24px Arial"; ctx.fillText("See all 100 reactions →", 1168, 582);
  ctx.font = "18px Arial"; ctx.fillText("100reactions.com", 1168, 610); ctx.textAlign = "left";
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Image generation failed")), "image/png"));
  return { blob, width: canvas.width, height: canvas.height };
}
