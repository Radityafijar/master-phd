import { createHash, randomBytes } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { signWorkerRequest } from "@/lib/hmac";

const BASE = process.env.APP_URL ?? "http://localhost:3000";

async function login() {
  const response = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "owner@example.com", password: "owner-password" }),
  });
  return response.headers.get("set-cookie")?.split(";")[0] ?? "";
}

async function signedFetch(
  path: string,
  init: { method: string; body?: string; keyId: string; secret: string; idempotency?: string },
) {
  const rawBody = init.body ?? "";
  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = randomBytes(8).toString("hex");
  const signature = signWorkerRequest(init.secret, init.method, path.split("?")[0], timestamp, nonce, rawBody);
  return fetch(`${BASE}${path}`, {
    method: init.method,
    headers: {
      "Content-Type": "application/json",
      "X-Worker-Key-Id": init.keyId,
      "X-Timestamp": timestamp,
      "X-Nonce": nonce,
      "X-Signature": signature,
      ...(init.idempotency ? { "Idempotency-Key": init.idempotency } : {}),
    },
    body: init.method === "GET" ? undefined : rawBody,
  });
}

describe("MVP 4 worker APIs", () => {
  let cookie = "";
  let keyId = "";
  let secret = "";
  let jobId = "";

  beforeAll(async () => {
    cookie = await login();
    const created = await fetch(`${BASE}/api/internal/worker-clients`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({ name: "Test Worker" }),
    });
    const payload = await created.json();
    keyId = payload.keyId;
    secret = payload.hmacSecret;
    expect(payload.hmacSecret).toBeTruthy();

    const listed = await fetch(`${BASE}/api/internal/worker-clients`, { headers: { cookie } });
    const listBody = await listed.json();
    expect(JSON.stringify(listBody)).not.toContain(secret);

    const job = await fetch(`${BASE}/api/internal/research-jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({
        title: "Verify KAUST deadline",
        instructions: "Check official timeline",
        targetType: "program",
        targetKey: "PRG-KAUST-MS-CS",
      }),
    });
    jobId = (await job.json()).job.id;
  });

  it("rejects unsigned worker polling", async () => {
    const response = await fetch(`${BASE}/api/worker/jobs`);
    expect(response.status).toBe(401);
  });

  it("polls, claims, and ingests a review item", async () => {
    const poll = await signedFetch("/api/worker/jobs?status=queued&limit=50", {
      method: "GET",
      keyId,
      secret,
    });
    expect(poll.status).toBe(200);
    const pollBody = await poll.json();
    expect(pollBody.jobs.some((job: { id: string }) => job.id === jobId)).toBe(true);

    const claim = await signedFetch(`/api/worker/jobs/${jobId}/claim`, {
      method: "POST",
      body: JSON.stringify({ leaseMinutes: 120 }),
      keyId,
      secret,
    });
    expect(claim.status).toBe(200);

    const ingestBody = JSON.stringify({
      jobId,
      summary: "sample ingest",
      items: [
        {
          entity: "tip",
          externalKey: `TIP-INGEST-TEST-${Date.now()}`,
          data: { title: "[SAMPLE] Ingest tip", summary: "Created by worker test" },
          sourceUrl: "https://example.edu/tip",
          verifiedAt: "2026-12-31",
          confidence: "UNVERIFIED",
        },
      ],
    });
    const ingest = await signedFetch("/api/worker/ingest", {
      method: "POST",
      body: ingestBody,
      keyId,
      secret,
      idempotency: `idem-${createHash("sha256").update(ingestBody).digest("hex").slice(0, 12)}`,
    });
    expect(ingest.status).toBe(202);
    const ingestResult = await ingest.json();
    const reviewId = ingestResult.items[0].reviewItemId as string;

    const approve = await fetch(`${BASE}/api/internal/review-items/${reviewId}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({}),
    });
    expect(approve.status).toBe(200);
  });
});
