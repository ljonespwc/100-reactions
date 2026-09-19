import sharp from "sharp";
import { PREVIEW_WIDTH, PREVIEW_HEIGHT } from "./share-preview";

// Decode and re-encode a bounded browser canvas. Strip metadata and reject SVG,
// animation, or unexpected dimensions before publishing a public image.
export async function normalizePreviewPng(value: unknown): Promise<string> {
  if (typeof value !== "string" || value.length > 409600 || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) throw new Error("Invalid preview");
  const buffer = Buffer.from(value, "base64");
  const image = sharp(buffer, { limitInputPixels: PREVIEW_WIDTH * PREVIEW_HEIGHT, failOn: "warning" });
  const meta = await image.metadata();
  if (meta.format !== "png" || meta.width !== PREVIEW_WIDTH || meta.height !== PREVIEW_HEIGHT || (meta.pages ?? 1) !== 1) throw new Error("Invalid preview");
  const png = (await image.png().toBuffer()).toString("base64");
  if (png.length > 409600) throw new Error("Preview too large");
  return png;
}
