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

describe("documents and kanban APIs", () => {
  let ownerCookie = "";
  let viewerCookie = "";
  let programId = "";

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
    const program = await prisma.program.findUniqueOrThrow({
      where: { externalKey: "PRG-KAUST-MS-CS" },
    });
    programId = program.id;
  });

  it("creates, lists, updates, links, and deletes a document", async () => {
    const created = await fetch(`${BASE}/api/internal/documents`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        name: `Statement of Purpose - KAUST ${Date.now()}`,
        category: "SOP",
        targetDate: "2027-01-10",
      }),
    });
    expect(created.status).toBe(201);
    const createdBody = await created.json();
    expect(createdBody.document.id).toBeTruthy();
    expect(createdBody.document.status).toBe("NOT_STARTED");

    const listed = await fetch(`${BASE}/api/internal/documents`, {
      headers: { cookie: ownerCookie },
    });
    expect(listed.status).toBe(200);
    const listedBody = await listed.json();
    expect(Array.isArray(listedBody.documents)).toBe(true);
    expect(listedBody.grouped.some((group: { category: string }) => group.category === "SOP")).toBe(
      true,
    );
    const match = listedBody.documents.find(
      (item: { id: string }) => item.id === createdBody.document.id,
    );
    expect(match).toMatchObject({
      name: createdBody.document.name,
      category: "SOP",
      status: "NOT_STARTED",
    });

    const patched = await fetch(
      `${BASE}/api/internal/documents/${createdBody.document.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie: ownerCookie },
        body: JSON.stringify({
          status: "IN_PROGRESS",
          fileUrl: "https://drive.google.com/file/d/sop",
        }),
      },
    );
    expect(patched.status).toBe(200);
    const patchedBody = await patched.json();
    expect(patchedBody.document.status).toBe("IN_PROGRESS");
    expect(patchedBody.document.fileUrl).toBe("https://drive.google.com/file/d/sop");

    const application = await fetch(`${BASE}/api/internal/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ programId, intake: "Fall 2027" }),
    });
    const applicationBody = await application.json();
    const linked = await fetch(
      `${BASE}/api/internal/documents/${createdBody.document.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie: ownerCookie },
        body: JSON.stringify({ applicationId: applicationBody.application.id }),
      },
    );
    expect(linked.status).toBe(200);
    expect((await linked.json()).document.applicationId).toBe(
      applicationBody.application.id,
    );

    const viewerList = await fetch(`${BASE}/api/internal/applications`, {
      headers: { cookie: viewerCookie },
    });
    expect(viewerList.status).toBe(200);

    const viewerDocs = await fetch(`${BASE}/api/internal/documents`, {
      headers: { cookie: viewerCookie },
    });
    expect(viewerDocs.status).toBe(403);

    await fetch(`${BASE}/api/internal/documents/${createdBody.document.id}`, {
      method: "DELETE",
      headers: { cookie: ownerCookie },
    });
    await fetch(`${BASE}/api/internal/applications/${applicationBody.application.id}`, {
      method: "DELETE",
      headers: { cookie: ownerCookie },
    });
  });

  it("reorders tasks and updates dashboard document progress", async () => {
    const stamp = Date.now();
    const first = await fetch(`${BASE}/api/internal/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ title: `Kanban A ${stamp}`, status: "TODO" }),
    });
    const second = await fetch(`${BASE}/api/internal/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ title: `Kanban B ${stamp}`, status: "TODO" }),
    });
    const firstBody = await first.json();
    const secondBody = await second.json();

    const reordered = await fetch(`${BASE}/api/internal/tasks/reorder`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        items: [
          { id: secondBody.task.id, status: "IN_PROGRESS", position: 0 },
          { id: firstBody.task.id, status: "TODO", position: 0 },
        ],
      }),
    });
    expect(reordered.status).toBe(200);
    const moved = await prisma.task.findUniqueOrThrow({
      where: { id: secondBody.task.id },
    });
    expect(moved.status).toBe("IN_PROGRESS");
    expect(moved.position).toBe(0);

    const viewerReorder = await fetch(`${BASE}/api/internal/tasks/reorder`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: viewerCookie },
      body: JSON.stringify({
        items: [{ id: firstBody.task.id, status: "TODO", position: 0 }],
      }),
    });
    expect(viewerReorder.status).toBe(403);

    await prisma.task.deleteMany({
      where: { id: { in: [firstBody.task.id, secondBody.task.id] } },
    });

    const before = await prisma.document.findMany({ select: { id: true, status: true } });
    const docs = [];
    for (let index = 0; index < 5; index += 1) {
      docs.push(
        await prisma.document.create({
          data: {
            name: `Progress doc ${stamp}-${index}`,
            category: "OTHER",
            status: index < 2 ? "VERIFIED" : "NOT_STARTED",
          },
        }),
      );
    }
    const dashboard = await fetch(`${BASE}/api/internal/dashboard`, {
      headers: { cookie: ownerCookie },
    });
    const dashboardBody = await dashboard.json();
    const verified = before.filter((item) => item.status === "VERIFIED").length + 2;
    const total = before.length + 5;
    expect(dashboardBody.documents.label).toBe(
      `${verified}/${total} documents complete (${Math.round((verified / total) * 100)}%)`,
    );
    await prisma.document.deleteMany({
      where: { id: { in: docs.map((item) => item.id) } },
    });
  });
});
