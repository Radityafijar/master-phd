import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function canonicalString(
  method: string,
  path: string,
  timestamp: string,
  nonce: string,
  rawBody: string,
): string {
  return ["v1", method.toUpperCase(), path, timestamp, nonce, sha256Hex(rawBody)].join(
    "\n",
  );
}

export function signWorkerRequest(
  secret: string,
  method: string,
  path: string,
  timestamp: string,
  nonce: string,
  rawBody: string,
): string {
  const digest = createHmac("sha256", secret)
    .update(canonicalString(method, path, timestamp, nonce, rawBody))
    .digest("hex");
  return `v1=${digest}`;
}

export function verifyWorkerSignature(
  secret: string,
  expected: string,
  given: string,
): boolean {
  const left = Buffer.from(expected);
  const right = Buffer.from(given);
  if (left.length !== right.length) {
    return false;
  }
  return timingSafeEqual(left, right);
}

export function parseWorkerTimestamp(value: string): number | null {
  if (/^\d+$/.test(value)) {
    const numeric = Number(value);
    return numeric > 1_000_000_000_000 ? Math.floor(numeric / 1000) : numeric;
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : Math.floor(parsed / 1000);
}
