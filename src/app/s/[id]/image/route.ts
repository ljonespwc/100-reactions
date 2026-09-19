import { readSharedPreview } from "@/lib/share-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const png = await readSharedPreview((await params).id);
    if (!png) return new Response("Crowd not found", { status: 404, headers: { "Cache-Control": "no-store" } });
    return new Response(new Uint8Array(Buffer.from(png, "base64")), { headers: {
      "Content-Type": "image/png", "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex", "X-Content-Type-Options": "nosniff",
    } });
  } catch { return new Response("Preview temporarily unavailable", { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
