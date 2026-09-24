export const FREE_RUNS = 10;
export const DEFAULT_DAILY_RUNS = 10_000;
export function configuredDailyLimit(raw: string | undefined) {
  if (raw === undefined) return DEFAULT_DAILY_RUNS;
  const limit = Number(raw);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > DEFAULT_DAILY_RUNS) throw new Error("Invalid daily limit.");
  return limit;
}
export type Allowance = { remaining: number; paidRemaining?: number; localUnlimited?: boolean; limit: number; available: boolean; reason: string | null };

export function readAllowance(value: unknown): Allowance | null {
  if (!value || typeof value !== "object") return null;
  const a = value as Allowance;
  // Accept the previous database allowance while the app and migration roll out.
  return (a.localUnlimited === undefined || typeof a.localUnlimited === "boolean") && Number.isInteger(a.remaining) && a.remaining >= 0 && a.remaining <= a.limit && (a.paidRemaining === undefined || (Number.isSafeInteger(a.paidRemaining) && a.paidRemaining >= 0)) && (a.limit === FREE_RUNS || a.limit === 3) && typeof a.available === "boolean" && (a.reason === null || typeof a.reason === "string") ? a : null;
}
