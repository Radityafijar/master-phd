import { NextResponse } from "next/server";
import { processIngest, type IngestPayload } from "@/lib/ingest";
import { checkRateLimit } from "@/lib/rate-limit";
import { authenticateWorkerRequest } from "@/lib/worker-auth";

export async function POST(request: Request) {
  const auth = await authenticateWorkerRequest(request);
  if (auth instanceof Response) return auth;

  const limit = Number(process.env.INGEST_RATE_LIMIT_PER_MIN ?? "60") || 60;
  if (!checkRateLimit(auth.worker.id, limit)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const idempotencyKey = request.headers.get("idempotency-key");
  if (!idempotencyKey) {
    return NextResponse.json({ error: "Missing required header: Idempotency-Key" }, { status: 400 });
  }

  let payload: IngestPayload;
  try {
    payload = JSON.parse(auth.rawBody) as IngestPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const result = await processIngest({
    workerId: auth.worker.id,
    idempotencyKey,
    rawBody: auth.rawBody,
    payload,
  });
  return NextResponse.json(result.body, { status: result.status });
}
