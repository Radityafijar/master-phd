import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { destroySessionByToken } from "@/lib/auth";
import { SESSION_COOKIE_NAME, sessionCookieOptions } from "@/lib/session-token";

export async function POST() {
  const cookieStore = await cookies();
  await destroySessionByToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    ...sessionCookieOptions(new Date(0)),
    expires: new Date(0),
    maxAge: 0,
  });
  return response;
}
