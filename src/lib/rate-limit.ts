// Per-process guard for provider-backed public routes. A distributed limiter is
// required before deploying with more than one server instance.
const counters = new Map<string, { window: number; count: number }>();
export function consume(bucket: string, limit: number): boolean {
  const window = Math.floor(Date.now() / 60_000);
  const current = counters.get(bucket);
  if (!current || current.window !== window) { counters.set(bucket, { window, count: 1 }); return true; }
  if (current.count >= limit) return false;
  current.count++;
  return true;
}
