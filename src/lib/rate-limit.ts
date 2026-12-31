const hits = new Map<string, number[]>();
const failures = new Map<string, number[]>();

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

export const PASSWORD_CHANGE_FAILURE_LIMIT = 5;
export const PASSWORD_CHANGE_FAILURE_WINDOW_MS = 15 * 60 * 1000;

export function isPasswordChangeLimited(userId: string): boolean {
  const now = Date.now();
  const windowStart = now - PASSWORD_CHANGE_FAILURE_WINDOW_MS;
  const recent = (failures.get(userId) ?? []).filter((stamp) => stamp >= windowStart);
  failures.set(userId, recent);
  return recent.length >= PASSWORD_CHANGE_FAILURE_LIMIT;
}

export function recordPasswordChangeFailure(userId: string) {
  const recent = failures.get(userId) ?? [];
  recent.push(Date.now());
  failures.set(userId, recent);
}

export function clearPasswordChangeFailures(userId: string) {
  failures.delete(userId);
}
