export class RequestError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

type Options = RequestInit & { message: string; timeoutMs?: number };

// No automatic retries: callers retain control of operation IDs and paid actions.
export async function requestJson<T = Record<string, unknown>>(url: string, options: Options): Promise<T> {
  const { message, timeoutMs = 15_000, signal: callerSignal, ...init } = options;
  const deadline = AbortSignal.timeout(timeoutMs);
  const signal = callerSignal ? AbortSignal.any([callerSignal, deadline]) : deadline;
  try {
    const response = await fetch(url, { ...init, signal });
    let data: unknown;
    try { data = await response.json(); }
    catch { throw new RequestError(message, response.status); }
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new RequestError(message, response.status);
    if (!response.ok) {
      const error = (data as Record<string, unknown>).error;
      throw new RequestError(typeof error === "string" && error.trim() ? error : message, response.status);
    }
    return data as T;
  } catch (error) {
    if (callerSignal?.aborted) throw error;
    if (deadline.aborted) throw new RequestError(`${message} The request timed out; please try again.`, 0);
    if (error instanceof RequestError) throw error;
    throw new RequestError(message, 0);
  }
}
