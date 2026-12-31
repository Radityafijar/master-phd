import { beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { clearPasswordChangeFailures } from "@/lib/rate-limit";

const BASE = process.env.APP_URL ?? "http://localhost:3000";

async function login(email: string, password: string) {
  const response = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return {
    status: response.status,
    cookie: response.headers.get("set-cookie")?.split(";")[0] ?? "",
  };
}

describe("change password API", () => {
  beforeAll(async () => {
    await prisma.user.update({
      where: { email: "owner@example.com" },
      data: { passwordHash: await hashPassword("owner-password") },
    });
    const owner = await prisma.user.findUniqueOrThrow({
      where: { email: "owner@example.com" },
    });
    clearPasswordChangeFailures(owner.id);
  });

  it("rejects a short new password and a wrong current password", async () => {
    const session = await login("owner@example.com", "owner-password");
    const short = await fetch(`${BASE}/api/internal/password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: session.cookie },
      body: JSON.stringify({
        currentPassword: "owner-password",
        newPassword: "short",
        confirmPassword: "short",
      }),
    });
    expect(short.status).toBe(400);

    const wrong = await fetch(`${BASE}/api/internal/password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: session.cookie },
      body: JSON.stringify({
        currentPassword: "not-the-password",
        newPassword: "new-owner-password",
        confirmPassword: "new-owner-password",
      }),
    });
    expect(wrong.status).toBe(401);
  });

  it("changes the password, writes audit, and invalidates other sessions", async () => {
    const first = await login("owner@example.com", "owner-password");
    const second = await login("owner@example.com", "owner-password");

    const changed = await fetch(`${BASE}/api/internal/password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: first.cookie },
      body: JSON.stringify({
        currentPassword: "owner-password",
        newPassword: "new-owner-password",
        confirmPassword: "new-owner-password",
      }),
    });
    expect(changed.status).toBe(200);

    const owner = await prisma.user.findUniqueOrThrow({
      where: { email: "owner@example.com" },
    });
    expect(owner.passwordHash.startsWith("$argon2id$")).toBe(true);
    expect(await verifyPassword(owner.passwordHash, "new-owner-password")).toBe(true);

    const stillCurrent = await fetch(`${BASE}/api/auth/me`, {
      headers: { cookie: first.cookie },
    });
    expect(stillCurrent.status).toBe(200);

    const other = await fetch(`${BASE}/api/auth/me`, {
      headers: { cookie: second.cookie },
    });
    expect(other.status).toBe(401);

    const audit = await prisma.auditLog.findFirst({
      where: { action: "password.changed", actorId: owner.id },
      orderBy: { createdAt: "desc" },
    });
    expect(audit).toBeTruthy();

    await prisma.user.update({
      where: { id: owner.id },
      data: { passwordHash: await hashPassword("owner-password") },
    });
  });

  it("rate-limits repeated failed attempts", async () => {
    const email = `password-limit-${Date.now()}@example.com`;
    await prisma.user.create({
      data: {
        email,
        name: "Password Limit",
        role: "VIEWER",
        passwordHash: await hashPassword("viewer-password-12"),
      },
    });
    const session = await login(email, "viewer-password-12");

    let lastStatus = 0;
    for (let i = 0; i < 6; i += 1) {
      const response = await fetch(`${BASE}/api/internal/password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: session.cookie },
        body: JSON.stringify({
          currentPassword: "wrong-password",
          newPassword: "another-long-password",
          confirmPassword: "another-long-password",
        }),
      });
      lastStatus = response.status;
    }
    expect(lastStatus).toBe(429);
  });
});
