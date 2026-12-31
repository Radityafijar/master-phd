const hits = new Map<string, number[]>();

export function checkRateLimit(key: string, limitPerMin: number): boolean {
  const now = Date.now();
  const windowStart = now - 60_000;
  const recent = (hits.get(key) ?? []).filter((stamp) => stamp >= windowStart);
  if (recent.length >= limitPerMin) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}
