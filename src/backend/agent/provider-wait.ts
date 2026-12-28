import type { CauseCode } from "@openbot/telemetry";

// Work in a channel has nobody who presses a button. When no model can take it after one of these
// provider errors, it waits and starts again by itself.
export const PROVIDER_WAIT_CAUSES: ReadonlySet<CauseCode> = new Set([
  "billing",
  "usage_limit",
  "rate_limit",
  "provider_unavailable",
]);

export const PROVIDER_WAIT_LIMIT = 48;

const PROVIDER_WAIT_MS = [10 * 60_000, 20 * 60_000, 40 * 60_000] as const;
const PROVIDER_WAIT_MAX_MS = 60 * 60_000;

/** The time, in seconds, when the work may start again. `earlier` is the number of waits before this one. */
export function providerWaitEnd(earlier: number, resetDelayMs: number | null, now = Date.now()): number {
  const wait = Math.max(PROVIDER_WAIT_MS[earlier] ?? PROVIDER_WAIT_MAX_MS, resetDelayMs ?? 0);
  return Math.ceil((now + wait) / 1_000);
}
