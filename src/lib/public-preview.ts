import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import type { CrowdResult } from "./crowd";
import { previewDetails, previewLines } from "./share-preview";
const escape = (value: string) => value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
// No uploaded pixels, external URLs, HTML or caller-provided role labels.
export async function renderPublicPreview(result: CrowdResult) {
  const details = previewDetails(result);
  const text = (value: string, x: number, y: number, size: number, anchor = "start", weight = "normal") => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}">${escape(value)}</text>`;
  const cards = await Promise.all(details.people.map(async ({ person, reaction }, i) => {
    const x = 32 + i % 5 * 229.6, y = 198 + Math.floor(i / 5) * 174;
    const emoji = await readFile(join(process.cwd(), "public", "emoji-preview", `${reaction.id}.png`));
    return `<rect x="${x}" y="${y}" width="217.6" height="160" rx="15" fill="white"/><image x="${x + 68.8}" y="${y + 8}" width="80" height="80" href="data:image/png;base64,${emoji.toString("base64")}"/>` + previewLines(person.role, 15, 2).map((line,j) => text(line, x+108.8, y+115+j*29,26,"middle")).join("");
  }));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#f5f6ed"/><g fill="#252923" font-family="Arial, sans-serif">${text("100 reactions",32,49,26,"start","bold")}${text(`Crowd Impact ${details.score} / 100`,1168,49,24,"end")}${previewLines(result.event,49,2).map((line,i)=>text(line,32,110+i*48,40,"start","bold")).join("")}${cards.join("")}${text("10 featured people · A fictional crowd, not a poll",32,582,22)}${text("See all 100 reactions →",1168,582,24,"end","bold")}${text("100reactions.com",1168,610,18,"end")}</g></svg>`;
  return (await sharp(Buffer.from(svg)).png().toBuffer()).toString("base64");
}
