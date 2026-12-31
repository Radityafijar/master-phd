import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { encryptSecret } from "@/lib/encryption";
import { hashPassword } from "@/lib/password";
import { requireOwner } from "@/lib/rbac";
import { generateWorkerKeyId, generateWorkerSecret } from "@/lib/worker-auth";
import { writeAuditLog } from "@/lib/audit";

const createSchema = z.object({
  name: z.string().min(1),
  callbackUrl: z.string().url().optional().or(z.literal("")),
});

export async function GET() {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;

  const clients = await prisma.workerClient.findMany({
    select: {
      id: true,
      name: true,
      keyId: true,
      callbackUrl: true,
      active: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ clients });
}

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;

  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const hmacSecret = generateWorkerSecret();
  const client = await prisma.workerClient.create({
    data: {
      name: parsed.data.name,
      callbackUrl: parsed.data.callbackUrl || null,
      keyId: generateWorkerKeyId(),
      hmacSecretEnc: encryptSecret(hmacSecret),
      secretHash: await hashPassword(hmacSecret),
      active: true,
    },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "worker.created",
    entity: "WorkerClient",
    entityKey: client.keyId,
    after: { name: client.name, keyId: client.keyId },
  });

  return NextResponse.json({
    id: client.id,
    name: client.name,
    keyId: client.keyId,
    hmacSecret,
    callbackUrl: client.callbackUrl,
    active: client.active,
    createdAt: client.createdAt,
  });
}
