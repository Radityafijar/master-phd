import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { encryptSecret } from "@/lib/encryption";
import { hashPassword } from "@/lib/password";
import { requireOwner } from "@/lib/rbac";
import { generateWorkerSecret } from "@/lib/worker-auth";
import { writeAuditLog } from "@/lib/audit";

const patchSchema = z.object({
  active: z.boolean().optional(),
  rotateSecret: z.boolean().optional(),
  name: z.string().min(1).optional(),
  callbackUrl: z.string().url().nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const existing = await prisma.workerClient.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Worker client not found" }, { status: 404 });
  }

  let hmacSecret: string | undefined;
  const data: {
    active?: boolean;
    name?: string;
    callbackUrl?: string | null;
    hmacSecretEnc?: string;
    secretHash?: string;
  } = {};
  if (typeof parsed.data.active === "boolean") data.active = parsed.data.active;
  if (parsed.data.name) data.name = parsed.data.name;
  if (parsed.data.callbackUrl !== undefined) data.callbackUrl = parsed.data.callbackUrl;
  if (parsed.data.rotateSecret) {
    hmacSecret = generateWorkerSecret();
    data.hmacSecretEnc = encryptSecret(hmacSecret);
    data.secretHash = await hashPassword(hmacSecret);
  }

  const client = await prisma.workerClient.update({ where: { id }, data });
  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: parsed.data.rotateSecret ? "worker.secret_rotated" : "worker.updated",
    entity: "WorkerClient",
    entityKey: client.keyId,
    after: { active: client.active, name: client.name },
  });

  return NextResponse.json({
    id: client.id,
    name: client.name,
    keyId: client.keyId,
    active: client.active,
    callbackUrl: client.callbackUrl,
    createdAt: client.createdAt,
    ...(hmacSecret ? { hmacSecret } : {}),
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.workerClient.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Worker client not found" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.requestNonce.deleteMany({ where: { keyId: existing.keyId } }),
    prisma.ingestBatch.deleteMany({ where: { workerId: id } }),
    prisma.researchJob.updateMany({
      where: { workerId: id },
      data: { workerId: null },
    }),
    prisma.workerClient.delete({ where: { id } }),
  ]);

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "worker.deleted",
    entity: "WorkerClient",
    entityKey: existing.keyId,
  });

  return NextResponse.json({ ok: true });
}
