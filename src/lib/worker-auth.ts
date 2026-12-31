import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/db";
import { decryptSecret } from "@/lib/encryption";
import {
  parseWorkerTimestamp,
  signWorkerRequest,
  verifyWorkerSignature,
} from "@/lib/hmac";

const WINDOW_SECONDS = 300;

export function generateWorkerKeyId(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = randomBytes(24);
  let suffix = "";
  for (const byte of bytes) {
    suffix += alphabet[byte % alphabet.length];
  }
  return `wk_${suffix}`;
}

export function generateWorkerSecret(): string {
  return randomBytes(32).toString("hex");
}

export type WorkerAuthSuccess = {
  worker: { id: string; keyId: string; name: string; callbackUrl: string | null };
  rawBody: string;
};

export async function authenticateWorkerRequest(
  request: Request,
): Promise<WorkerAuthSuccess | Response> {
  const keyId =
    request.headers.get("x-worker-key-id") ?? request.headers.get("x-key-id");
  const timestamp = request.headers.get("x-timestamp");
  const nonce = request.headers.get("x-nonce");
  const signature = request.headers.get("x-signature");

  if (!keyId) {
    return Response.json({ error: "Missing required header: X-Worker-Key-Id" }, { status: 401 });
  }
  if (!timestamp) {
    return Response.json({ error: "Missing required header: X-Timestamp" }, { status: 401 });
  }
  if (!nonce) {
    return Response.json({ error: "Missing required header: X-Nonce" }, { status: 401 });
  }
  if (!signature) {
    return Response.json({ error: "Missing required header: X-Signature" }, { status: 401 });
  }

  const worker = await prisma.workerClient.findUnique({ where: { keyId } });
  if (!worker) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }
  if (!worker.active) {
    return Response.json({ error: "Worker client inactive" }, { status: 401 });
  }

  const ts = parseWorkerTimestamp(timestamp);
  if (ts == null) {
    return Response.json({ error: "Request timestamp expired" }, { status: 401 });
  }
  const now = Math.floor(Date.now() / 1000);
  if (now - ts > WINDOW_SECONDS) {
    return Response.json({ error: "Request timestamp expired" }, { status: 401 });
  }
  if (ts - now > WINDOW_SECONDS) {
    return Response.json({ error: "Request timestamp in future" }, { status: 401 });
  }

  await prisma.requestNonce.deleteMany({
    where: { createdAt: { lt: new Date(Date.now() - 10 * 60 * 1000) } },
  });

  try {
    await prisma.requestNonce.create({ data: { keyId, nonce } });
  } catch {
    return Response.json({ error: "Nonce already used" }, { status: 401 });
  }

  const rawBody = await request.text();
  const url = new URL(request.url);
  const path = url.pathname;
  const secret = decryptSecret(worker.hmacSecretEnc);
  const expected = signWorkerRequest(
    secret,
    request.method,
    path,
    timestamp,
    nonce,
    rawBody,
  );

  if (!verifyWorkerSignature(secret, expected, signature)) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  return {
    worker: {
      id: worker.id,
      keyId: worker.keyId,
      name: worker.name,
      callbackUrl: worker.callbackUrl,
    },
    rawBody,
  };
}
