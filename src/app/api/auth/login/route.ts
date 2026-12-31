import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/auth";
import { SESSION_COOKIE_NAME, sessionCookieOptions } from "@/lib/session-token";
import { jsonError, parseJson } from "@/lib/api";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = await parseJson(request, loginSchema);
  if ("error" in parsed) {
    return parsed.error;
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.trim().toLowerCase() },
  });

  if (!user || !(await verifyPassword(user.passwordHash, parsed.data.password))) {
    return jsonError("Invalid email or password", 401);
  }

  const session = await createSession(user.id);
  const response = NextResponse.json({
    user: { email: user.email, role: user.role },
  });
  response.cookies.set(
    SESSION_COOKIE_NAME,
    session.token,
    sessionCookieOptions(session.expiresAt),
  );
  return response;
}
