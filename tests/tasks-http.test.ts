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

describe("tasks CRUD API", () => {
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

  it("creates, filters, updates, links, and deletes a task", async () => {
    const stamp = Date.now();
    const created = await fetch(`${BASE}/api/internal/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        title: `Write KAUST SOP first draft ${stamp}`,
        status: "TODO",
        priority: "P2",
        dueDate: "2027-01-05",
      }),
    });
    expect(created.status).toBe(201);
    const createdBody = await created.json();
    expect(createdBody.task.id).toBeTruthy();
    expect(createdBody.task.createdAt).toBeTruthy();
    expect(createdBody.task.status).toBe("TODO");
    expect(createdBody.task.priority).toBe("P2");

    const critical = await fetch(`${BASE}/api/internal/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        title: `Critical task ${stamp}`,
        status: "IN_PROGRESS",
        priority: "P1",
        dueDate: "2027-01-02",
      }),
    });
    expect(critical.status).toBe(201);
    const done = await fetch(`${BASE}/api/internal/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        title: `Done task ${stamp}`,
        status: "DONE",
        priority: "P4",
      }),
    });
    expect(done.status).toBe(201);

    const listed = await fetch(
      `${BASE}/api/internal/tasks?status=TODO,IN_PROGRESS`,
      { headers: { cookie: ownerCookie } },
    );
    expect(listed.status).toBe(200);
    const listedBody = await listed.json();
    const filtered = listedBody.tasks.filter((task: { title: string }) =>
      task.title.includes(String(stamp)),
    );
    expect(filtered.every((task: { status: string }) =>
      task.status === "TODO" || task.status === "IN_PROGRESS",
    )).toBe(true);
    const priorities = filtered.map((task: { priority: string }) => task.priority);
    expect(priorities).toEqual([...priorities].sort());

    const before = createdBody.task.updatedAt;
    await new Promise((resolve) => setTimeout(resolve, 20));
    const patched = await fetch(
      `${BASE}/api/internal/tasks/${createdBody.task.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie: ownerCookie },
        body: JSON.stringify({ status: "IN_PROGRESS" }),
      },
    );
    expect(patched.status).toBe(200);
    const patchedBody = await patched.json();
    expect(patchedBody.task.status).toBe("IN_PROGRESS");
    expect(new Date(patchedBody.task.updatedAt).getTime()).toBeGreaterThan(
      new Date(before).getTime(),
    );

    const deadline = await prisma.deadline.findFirstOrThrow({
      orderBy: { date: "asc" },
    });
    const linked = await fetch(
      `${BASE}/api/internal/tasks/${createdBody.task.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie: ownerCookie },
        body: JSON.stringify({ deadlineId: deadline.id }),
      },
    );
    expect(linked.status).toBe(200);
    expect((await linked.json()).task.deadlineId).toBe(deadline.id);

    const viewerList = await fetch(`${BASE}/api/internal/tasks`, {
      headers: { cookie: viewerCookie },
    });
    expect(viewerList.status).toBe(200);
    expect(Array.isArray((await viewerList.json()).tasks)).toBe(true);

    const deleted = await fetch(
      `${BASE}/api/internal/tasks/${createdBody.task.id}`,
      { method: "DELETE", headers: { cookie: ownerCookie } },
    );
    expect(deleted.status).toBe(200);
    const afterDelete = await fetch(`${BASE}/api/internal/tasks`, {
      headers: { cookie: ownerCookie },
    });
    const afterBody = await afterDelete.json();
    expect(
      afterBody.tasks.some((task: { id: string }) => task.id === createdBody.task.id),
    ).toBe(false);

    await prisma.task.deleteMany({
      where: { title: { contains: String(stamp) } },
    });
  });

  it("forbids viewer mutations", async () => {
    const created = await fetch(`${BASE}/api/internal/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ title: `Viewer lock ${Date.now()}` }),
    });
    expect(created.status).toBe(201);
    const { task } = await created.json();

    const post = await fetch(`${BASE}/api/internal/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: viewerCookie },
      body: JSON.stringify({ title: "Viewer task" }),
    });
    expect(post.status).toBe(403);

    const patch = await fetch(`${BASE}/api/internal/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: viewerCookie },
      body: JSON.stringify({ status: "DONE" }),
    });
    expect(patch.status).toBe(403);

    const remove = await fetch(`${BASE}/api/internal/tasks/${task.id}`, {
      method: "DELETE",
      headers: { cookie: viewerCookie },
    });
    expect(remove.status).toBe(403);

    await fetch(`${BASE}/api/internal/tasks/${task.id}`, {
      method: "DELETE",
      headers: { cookie: ownerCookie },
    });
  });
});
