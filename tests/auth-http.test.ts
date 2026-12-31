import { describe, expect, it, beforeAll } from "vitest";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";

const BASE = process.env.APP_URL ?? "http://localhost:3000";

async function waitForServer() {
  for (let i = 0; i < 30; i += 1) {
    try {
      const response = await fetch(`${BASE}/login`);
      if (response.ok || response.status === 307 || response.status === 200) {
        return;
      }
    } catch {
      // retry
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("App server is not running on " + BASE);
}

describe("auth HTTP endpoints", () => {
  beforeAll(async () => {
    await prisma.user.upsert({
      where: { email: "owner@example.com" },
      update: { role: "OWNER", passwordHash: await hashPassword("owner-password") },
      create: {
        email: "owner@example.com",
        name: "Owner",
        role: "OWNER",
        passwordHash: await hashPassword("owner-password"),
      },
    });
    await prisma.user.upsert({
      where: { email: "viewer@example.com" },
      update: { role: "VIEWER", passwordHash: await hashPassword("viewer-password") },
      create: {
        email: "viewer@example.com",
        name: "Viewer",
        role: "VIEWER",
        passwordHash: await hashPassword("viewer-password"),
      },
    });
    await waitForServer();
  });

  it("logs in owner and sets a session cookie", async () => {
    const response = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "owner@example.com",
        password: "owner-password",
      }),
    });
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toEqual({
      user: { email: "owner@example.com", role: "OWNER" },
    });
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("master_phd_session=");
    expect(cookie.toLowerCase()).toContain("httponly");
    expect(cookie.toLowerCase()).toContain("samesite=lax");
  });

  it("logs in viewer", async () => {
    const response = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "viewer@example.com",
        password: "viewer-password",
      }),
    });
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.user.role).toBe("VIEWER");
  });

  it("rejects invalid credentials", async () => {
    const response = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "owner@example.com",
        password: "wrong",
      }),
    });
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Invalid email or password" });
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("returns current user, forbids viewer mutations, and logs out", async () => {
    const login = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "viewer@example.com",
        password: "viewer-password",
      }),
    });
    const cookie = login.headers.get("set-cookie")?.split(";")[0] ?? "";

    const me = await fetch(`${BASE}/api/auth/me`, { headers: { cookie } });
    expect(me.status).toBe(200);
    expect((await me.json()).user.email).toBe("viewer@example.com");

    const mutate = await fetch(`${BASE}/api/internal/tasks`, {
      method: "POST",
      headers: { cookie },
    });
    expect(mutate.status).toBe(403);
    expect(await mutate.json()).toEqual({ error: "Forbidden" });

    const logout = await fetch(`${BASE}/api/auth/logout`, {
      method: "POST",
      headers: { cookie },
    });
    expect(logout.status).toBe(200);

    const meAfter = await fetch(`${BASE}/api/auth/me`, { headers: { cookie } });
    expect(meAfter.status).toBe(401);
  });
});
