import { RunError } from "./run-store";

// Keep raw bytes intact for Stripe signatures. Cancellation must never delay rejection.
export async function readBody(request: Request, maxBytes: number): Promise<Buffer> {
  if (Number(request.headers.get("content-length")) > maxBytes) {
    void request.body?.cancel().catch(() => {});
    throw new RunError("body_limit", "That request is too large.", 413);
  }
  const reader = request.body?.getReader();
  if (!reader) throw new RunError("input", "Missing request.", 400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(chunks);
      size += value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => {});
        throw new RunError("body_limit", "That request is too large.", 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
}
