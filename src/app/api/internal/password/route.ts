import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  clearPasswordChangeFailures,
  isPasswordChangeLimited,
  recordPasswordChangeFailure,
} from "@/lib/rate-limit";
import { requireUser } from "@/lib/rbac";
import { hashSessionToken, SESSION_COOKIE_NAME } from "@/lib/session-token";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(12),
  confirmPassword: z.string().min(1),
});

export async function POST(request: Request) {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) return user;

  if (isPasswordChangeLimited(user.id)) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan gagal. Coba lagi nanti." },
      { status: 429 },
    );
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Kata sandi baru minimal 12 karakter." },
      { status: 400 },
    );
  }

  if (parsed.data.newPassword !== parsed.data.confirmPassword) {
    return NextResponse.json(
      { error: "Konfirmasi kata sandi tidak cocok." },
      { status: 400 },
    );
  }

  const record = await prisma.user.findUnique({ where: { id: user.id } });
  if (!record || !(await verifyPassword(record.passwordHash, parsed.data.currentPassword))) {
    recordPasswordChangeFailure(user.id);
    return NextResponse.json(
      { error: "Kata sandi saat ini salah." },
      { status: 401 },
    );
  }

  const cookieStore = await cookies();
  const currentToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const currentHash = currentToken ? hashSessionToken(currentToken) : null;

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(parsed.data.newPassword) },
    });
    await tx.session.deleteMany({
      where: {
        userId: user.id,
        ...(currentHash ? { tokenHash: { not: currentHash } } : {}),
      },
    });
    await writeAuditLog(
      {
        actorType: "user",
        actorId: user.id,
        action: "password.changed",
        entity: "User",
        entityKey: user.email,
        after: { sessionsInvalidated: true },
      },
      tx,
    );
  });

  clearPasswordChangeFailures(user.id);
  return NextResponse.json({ ok: true });
}
