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

describe("MVP 2 goals and applications APIs", () => {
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

  it("creates a goal, milestone, completes it, and deletes the goal", async () => {
    const created = await fetch(`${BASE}/api/internal/goals`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        title: `Submit KAUST Application ${Date.now()}`,
        targetDate: "2027-01-15",
      }),
    });
    expect(created.status).toBe(201);
    const createdBody = await created.json();
    expect(createdBody.goal.id).toBeTruthy();
    expect(createdBody.goal.status).toBe("NOT_STARTED");

    const milestoneResponse = await fetch(
      `${BASE}/api/internal/goals/${createdBody.goal.id}/milestones`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: ownerCookie },
        body: JSON.stringify({ title: "Complete SOP", dueDate: "2027-01-01" }),
      },
    );
    expect(milestoneResponse.status).toBe(201);
    const milestoneBody = await milestoneResponse.json();
    expect(milestoneBody.goal.progress.label).toBe("0/1 milestones (0%)");

    const completed = await fetch(
      `${BASE}/api/internal/milestones/${milestoneBody.milestone.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie: ownerCookie },
        body: JSON.stringify({ status: "COMPLETED" }),
      },
    );
    expect(completed.status).toBe(200);
    expect((await completed.json()).goal.progress.label).toBe(
      "1/1 milestones (100%)",
    );

    const listed = await fetch(`${BASE}/api/internal/goals`, {
      headers: { cookie: ownerCookie },
    });
    const listedBody = await listed.json();
    expect(
      listedBody.goals.some(
        (goal: { id: string; progress: { label: string } }) =>
          goal.id === createdBody.goal.id &&
          goal.progress.label === "1/1 milestones (100%)",
      ),
    ).toBe(true);

    const deleted = await fetch(`${BASE}/api/internal/goals/${createdBody.goal.id}`, {
      method: "DELETE",
      headers: { cookie: ownerCookie },
    });
    expect(deleted.status).toBe(200);
    expect(
      await prisma.milestone.count({ where: { goalId: createdBody.goal.id } }),
    ).toBe(0);
  });

  it("forbids viewer goal mutations", async () => {
    const response = await fetch(`${BASE}/api/internal/goals`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: viewerCookie },
      body: JSON.stringify({ title: "Viewer goal" }),
    });
    expect(response.status).toBe(403);
  });

  it("creates an application, records stage history, and blocks terminal changes", async () => {
    const created = await fetch(`${BASE}/api/internal/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({
        programId,
        intake: "Fall 2027",
        fundingPlan: "Fellowship",
      }),
    });
    expect(created.status).toBe(201);
    const createdBody = await created.json();
    expect(createdBody.application.stage).toBe("RESEARCHING");

    const detail = await fetch(
      `${BASE}/api/internal/applications/${createdBody.application.id}`,
      { headers: { cookie: ownerCookie } },
    );
    const detailBody = await detail.json();
    expect(detailBody.application.stageHistory).toHaveLength(1);
    expect(detailBody.application.stageHistory[0]).toMatchObject({
      fromStage: null,
      toStage: "RESEARCHING",
    });

    for (const stage of ["SHORTLISTED", "PREPARING", "READY_TO_SUBMIT"] as const) {
      const moved = await fetch(
        `${BASE}/api/internal/applications/${createdBody.application.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json", cookie: ownerCookie },
          body: JSON.stringify({ stage }),
        },
      );
      expect(moved.status).toBe(200);
    }

    const submitted = await fetch(
      `${BASE}/api/internal/applications/${createdBody.application.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie: ownerCookie },
        body: JSON.stringify({
          stage: "SUBMITTED",
          stageNote: "Submitted via portal",
        }),
      },
    );
    expect(submitted.status).toBe(200);

    await fetch(`${BASE}/api/internal/applications/${createdBody.application.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ stage: "INTERVIEW" }),
    });
    await fetch(`${BASE}/api/internal/applications/${createdBody.application.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: ownerCookie },
      body: JSON.stringify({ stage: "OFFER" }),
    });
    const accepted = await fetch(
      `${BASE}/api/internal/applications/${createdBody.application.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie: ownerCookie },
        body: JSON.stringify({ stage: "ACCEPTED" }),
      },
    );
    expect(accepted.status).toBe(200);

    const terminal = await fetch(
      `${BASE}/api/internal/applications/${createdBody.application.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie: ownerCookie },
        body: JSON.stringify({ stage: "REJECTED" }),
      },
    );
    expect(terminal.status).toBe(400);
    expect(await terminal.json()).toEqual({
      error: "Cannot change stage from terminal state",
    });

    const history = await fetch(
      `${BASE}/api/internal/applications/${createdBody.application.id}`,
      { headers: { cookie: ownerCookie } },
    );
    const historyBody = await history.json();
    expect(historyBody.application.stageHistory.length).toBeGreaterThanOrEqual(3);
    expect(
      historyBody.application.stageHistory.some(
        (event: { note: string | null }) => event.note === "Submitted via portal",
      ),
    ).toBe(true);

    const listed = await fetch(`${BASE}/api/internal/applications`, {
      headers: { cookie: ownerCookie },
    });
    const listedBody = await listed.json();
    expect(
      listedBody.applications.some(
        (item: { id: string; programName: string; fundingPlan: string | null }) =>
          item.id === createdBody.application.id &&
          item.programName === "KAUST MS CS" &&
          item.fundingPlan === "Fellowship",
      ),
    ).toBe(true);

    const deleted = await fetch(
      `${BASE}/api/internal/applications/${createdBody.application.id}`,
      { method: "DELETE", headers: { cookie: ownerCookie } },
    );
    expect(deleted.status).toBe(200);
    expect(
      await prisma.applicationStageEvent.count({
        where: { applicationId: createdBody.application.id },
      }),
    ).toBe(0);
  });
});
