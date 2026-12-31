import { beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";

const BASE = process.env.APP_URL ?? "http://localhost:3000";

async function login(email: string, password: string) {
  const response = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return response.headers.get("set-cookie")?.split(";")[0] ?? "";
}

async function createTask(cookie: string, title: string) {
  const response = await fetch(`${BASE}/api/internal/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({ title, status: "TODO", priority: "P2" }),
  });
  expect(response.status).toBe(201);
  return (await response.json()).task as { id: string; title: string };
}

describe("remaining MVP 2 APIs", () => {
  let ownerCookie = "";
  let viewerCookie = "";

  beforeAll(async () => {
    await prisma.user.update({
      where: { email: "owner@example.com" },
      data: { passwordHash: await hashPassword("owner-password") },
    });
    await prisma.user.update({
      where: { email: "viewer@example.com" },
      data: { passwordHash: await hashPassword("viewer-password") },
    });
    ownerCookie = await login("owner@example.com", "owner-password");
    viewerCookie = await login("viewer@example.com", "viewer-password");
  });

  it("creates, lists, rejects cycles, and removes dependencies", async () => {
    const stamp = Date.now();
    const a = await createTask(ownerCookie, `Dep A ${stamp}`);
    const b = await createTask(ownerCookie, `Dep B ${stamp}`);
    const c = await createTask(ownerCookie, `Dep C ${stamp}`);

    const addAB = await fetch(`${BASE}/api/internal/tasks/${a.id}/dependencies`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ dependsOnId: b.id }),
    });
    expect(addAB.status).toBe(201);

    const addBC = await fetch(`${BASE}/api/internal/tasks/${b.id}/dependencies`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ dependsOnId: c.id }),
    });
    expect(addBC.status).toBe(201);

    const cycle = await fetch(`${BASE}/api/internal/tasks/${c.id}/dependencies`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ dependsOnId: a.id }),
    });
    expect(cycle.status).toBe(400);
    expect(await cycle.json()).toEqual({ error: "Circular dependency detected" });

    const listed = await fetch(`${BASE}/api/internal/tasks/${b.id}/dependencies`, {
      headers: { cookie: ownerCookie },
    });
    expect(listed.status).toBe(200);
    const listedBody = await listed.json();
    expect(listedBody.dependencies).toHaveLength(1);
    expect(listedBody.dependencies[0].dependsOn.title).toBe(c.title);

    const removed = await fetch(
      `${BASE}/api/internal/tasks/${b.id}/dependencies/${c.id}`,
      { method: "DELETE", headers: { cookie: ownerCookie } },
    );
    expect(removed.status).toBe(200);

    await Promise.all(
      [a.id, b.id, c.id].map((id) =>
        fetch(`${BASE}/api/internal/tasks/${id}`, {
          method: "DELETE",
          headers: { cookie: ownerCookie },
        }),
      ),
    );
  });

  it("lets owner manage budget and blocks viewer writes", async () => {
    const created = await fetch(`${BASE}/api/internal/budget`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        category: "VISA",
        description: `Visa fee ${Date.now()}`,
        amount: 1500000,
      }),
    });
    expect(created.status).toBe(201);
    const item = (await created.json()).item as { id: string; name: string };

    const viewerWrite = await fetch(`${BASE}/api/internal/budget`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: viewerCookie },
      body: JSON.stringify({ category: "VISA", description: "nope", amount: 1 }),
    });
    expect(viewerWrite.status).toBe(403);

    const listed = await fetch(`${BASE}/api/internal/budget`, {
      headers: { cookie: viewerCookie },
    });
    expect(listed.status).toBe(200);

    const patched = await fetch(`${BASE}/api/internal/budget/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ description: `${item.name} edited`, amount: 1600000 }),
    });
    expect(patched.status).toBe(200);

    const deleted = await fetch(`${BASE}/api/internal/budget/${item.id}`, {
      method: "DELETE",
      headers: { cookie: ownerCookie },
    });
    expect(deleted.status).toBe(200);
  });
});
