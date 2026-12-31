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

describe("MVP 3 prep and supervisor APIs", () => {
  let ownerCookie = "";
  let viewerCookie = "";
  let universityId = "";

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
    const university = await prisma.university.findUniqueOrThrow({
      where: { externalKey: "UNI-KAUST" },
    });
    universityId = university.id;
  });

  it("creates a prep module with checklist, sessions, and mock tests", async () => {
    const created = await fetch(`${BASE}/api/internal/prep-modules`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        type: "IELTS",
        title: `IELTS Preparation ${Date.now()}`,
        targetScore: "7.0",
        targetDate: "2027-03-15",
      }),
    });
    expect(created.status).toBe(201);
    const createdBody = await created.json();
    expect(createdBody.module.status).toBe("IN_PROGRESS");
    expect(createdBody.module.checklist.map((item: { title: string }) => item.title)).toEqual(
      expect.arrayContaining([
        "Register for IELTS test date",
        "Complete Listening practice tests",
        "Complete Reading practice tests",
        "Complete Writing Task 1 practice",
        "Complete Writing Task 2 practice",
        "Complete Speaking mock interviews",
        "Review weak areas",
        "Take official mock test",
      ]),
    );

    const listed = await fetch(`${BASE}/api/internal/prep-modules`, {
      headers: { cookie: ownerCookie },
    });
    expect(listed.status).toBe(200);
    const listedBody = await listed.json();
    expect(listedBody.modules.length).toBeGreaterThanOrEqual(1);
    expect(listedBody.modules[0].type).toBeTruthy();
    expect(listedBody.modules[0].title).toBeTruthy();
    expect(listedBody.modules[0].status).toBeTruthy();
    expect(listedBody.modules[0].checklistProgress).toBeTruthy();
    expect(listedBody.modules[0]).toHaveProperty("targetScore");
    expect(listedBody.modules[0]).toHaveProperty("targetDate");

    const itemId = createdBody.module.checklist[0].id as string;
    const patched = await fetch(`${BASE}/api/internal/checklist-items/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ done: true }),
    });
    expect(patched.status).toBe(200);
    const patchedBody = await patched.json();
    expect(patchedBody.item.done).toBe(true);
    expect(patchedBody.checklistProgress).toMatch(/^1\/8 /);

    const session = await fetch(`${BASE}/api/internal/study-sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        prepModuleId: createdBody.module.id,
        startedAt: "2027-01-05T09:00:00Z",
        durationMin: 90,
        focus: "Listening",
        notes: "Practice test 3, score improved to 7.5",
      }),
    });
    expect(session.status).toBe(201);
    const sessionBody = await session.json();
    expect(sessionBody.session.id).toBeTruthy();

    const invalidScore = await fetch(`${BASE}/api/internal/mock-tests`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        prepModuleId: createdBody.module.id,
        testType: "IELTS",
        takenAt: "2027-01-05",
        overall: 6.5,
        sectionScores: { listening: 10, reading: 6.5, writing: 6.0, speaking: 6.5 },
      }),
    });
    expect(invalidScore.status).toBe(400);
    expect((await invalidScore.json()).error).toBe("IELTS band score must be 0-9");

    const mock = await fetch(`${BASE}/api/internal/mock-tests`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        prepModuleId: createdBody.module.id,
        testType: "IELTS",
        takenAt: "2027-01-05",
        overall: 6.5,
        sectionScores: {
          listening: 7.0,
          reading: 6.5,
          writing: 6.0,
          speaking: 6.5,
        },
      }),
    });
    expect(mock.status).toBe(201);
    const mockBody = await mock.json();
    expect(mockBody.mockTest.id).toBeTruthy();

    const sessionId = sessionBody.session.id as string;
    const patchedSession = await fetch(`${BASE}/api/internal/study-sessions/${sessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ durationMin: 75, focus: "Reading", notes: "Updated notes" }),
    });
    expect(patchedSession.status).toBe(200);
    expect((await patchedSession.json()).session.durationMin).toBe(75);

    const mockId = mockBody.mockTest.id as string;
    const patchedMock = await fetch(`${BASE}/api/internal/mock-tests/${mockId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ overall: 7.0 }),
    });
    expect(patchedMock.status).toBe(200);
    expect((await patchedMock.json()).mockTest.overall).toBe(7);

    const greModule = await fetch(`${BASE}/api/internal/prep-modules`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ type: "GRE", title: `GRE Preparation ${Date.now()}` }),
    });
    expect(greModule.status).toBe(201);
    const greBody = await greModule.json();
    const invalidGre = await fetch(`${BASE}/api/internal/mock-tests`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        prepModuleId: greBody.module.id,
        testType: "GRE",
        takenAt: "2027-01-06",
        sectionScores: { verbal: 180, quant: 160, awa: 4 },
      }),
    });
    expect(invalidGre.status).toBe(400);
    expect((await invalidGre.json()).error).toBe("GRE Verbal score must be 130-170");

    const deletedSession = await fetch(`${BASE}/api/internal/study-sessions/${sessionId}`, {
      method: "DELETE",
      headers: { cookie: ownerCookie },
    });
    expect(deletedSession.status).toBe(200);

    const deletedMock = await fetch(`${BASE}/api/internal/mock-tests/${mockId}`, {
      method: "DELETE",
      headers: { cookie: ownerCookie },
    });
    expect(deletedMock.status).toBe(200);

    const viewerCreate = await fetch(`${BASE}/api/internal/prep-modules`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: viewerCookie },
      body: JSON.stringify({ type: "GRE", title: "Viewer GRE" }),
    });
    expect(viewerCreate.status).toBe(403);
  });

  it("creates supervisors and enforces outreach transitions", async () => {
    const created = await fetch(`${BASE}/api/internal/supervisors`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        name: `Prof. Jane Smith ${Date.now()}`,
        universityId,
        department: "Computer Science",
        researchAreas: "Machine Learning, NLP",
        email: "jane.smith@kaust.edu.sa",
        profileUrl: "https://kaust.edu.sa/faculty/jane-smith",
        fitNote: "Research aligns with my ML interests",
      }),
    });
    expect(created.status).toBe(201);
    const createdBody = await created.json();
    expect(createdBody.supervisor.outreachStatus).toBe("NOT_CONTACTED");

    const listed = await fetch(`${BASE}/api/internal/supervisors`, {
      headers: { cookie: ownerCookie },
    });
    expect(listed.status).toBe(200);
    const listedBody = await listed.json();
    expect(listedBody.supervisors[0].name).toBeTruthy();
    expect(listedBody.supervisors[0]).toHaveProperty("university");
    expect(listedBody.supervisors[0]).toHaveProperty("department");
    expect(listedBody.supervisors[0]).toHaveProperty("outreachStatus");
    expect(listedBody.supervisors[0]).toHaveProperty("lastContactAt");

    const invalid = await fetch(`${BASE}/api/internal/supervisors/${createdBody.supervisor.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ outreachStatus: "DECLINED" }),
    });
    expect(invalid.status).toBe(400);

    const emailed = await fetch(`${BASE}/api/internal/supervisors/${createdBody.supervisor.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        outreachStatus: "EMAIL_SENT",
        nextAction: "Follow up if no response by Jan 15",
      }),
    });
    expect(emailed.status).toBe(200);
    const emailedBody = await emailed.json();
    expect(emailedBody.supervisor.outreachStatus).toBe("EMAIL_SENT");
    expect(emailedBody.supervisor.lastContactAt).toBeTruthy();
    expect(emailedBody.supervisor.nextAction).toBe("Follow up if no response by Jan 15");

    const contacted = await fetch(`${BASE}/api/internal/supervisors?status=Contacted`, {
      headers: { cookie: ownerCookie },
    });
    const contactedBody = await contacted.json();
    expect(
      contactedBody.supervisors.every(
        (item: { outreachStatus: string }) => item.outreachStatus !== "NOT_CONTACTED",
      ),
    ).toBe(true);
  });
});
