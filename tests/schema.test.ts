import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";

const TABLES = [
  "User",
  "Session",
  "University",
  "Program",
  "Scholarship",
  "ProgramScholarship",
  "Deadline",
  "Requirement",
  "Source",
  "Goal",
  "Milestone",
  "Task",
  "TaskDependency",
  "ChecklistItem",
  "Application",
  "ApplicationStageEvent",
  "Document",
  "Supervisor",
  "Lab",
  "ResearchArea",
  "Publication",
  "ProgramSupervisor",
  "SupervisorResearchArea",
  "LabResearchArea",
  "ProgramResearchArea",
  "ResearchIdea",
  "OutreachAttempt",
  "Community",
  "Tip",
  "BudgetItem",
  "PrepModule",
  "StudySession",
  "MockTest",
  "WorkerClient",
  "ResearchJob",
  "WebhookDelivery",
  "IngestBatch",
  "ReviewItem",
  "AuditLog",
  "RequestNonce",
];

const ENUMS = [
  "Role",
  "ReviewStatus",
  "Confidence",
  "WindowTag",
  "TaskStatus",
  "Priority",
  "ApplicationStage",
  "DocumentStatus",
  "OutreachStatus",
  "AcceptingStudents",
  "TipCategory",
  "PrepType",
  "ResearchJobStatus",
  "IngestEntity",
  "IngestOperation",
];

describe("database schema", () => {
  it("creates all required tables", async () => {
    const rows = await prisma.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public'
    `;
    const names = rows.map((row) => row.tablename);
    for (const table of TABLES) {
      expect(names).toContain(table);
    }
  });

  it("defines all required enums", async () => {
    const rows = await prisma.$queryRaw<Array<{ typname: string }>>`
      SELECT typname FROM pg_type WHERE typtype = 'e'
    `;
    const names = rows.map((row) => row.typname);
    for (const enumName of ENUMS) {
      expect(names).toContain(enumName);
    }
  });

  it("includes MEDIUM_CONTACTED on Confidence", async () => {
    const rows = await prisma.$queryRaw<Array<{ enumlabel: string }>>`
      SELECT e.enumlabel
      FROM pg_enum e
      JOIN pg_type t ON e.enumtypid = t.oid
      WHERE t.typname = 'Confidence'
    `;
    const labels = rows.map((row) => row.enumlabel);
    expect(labels).toEqual(
      expect.arrayContaining([
        "HIGH_OFFICIAL",
        "MEDIUM_SECONDARY",
        "MEDIUM_CONTACTED",
        "ESTIMATED_PREVIOUS_CYCLE",
        "UNVERIFIED",
      ]),
    );
  });

  it("exposes research-batch columns", async () => {
    const columns = await prisma.$queryRaw<
      Array<{ table_name: string; column_name: string; is_nullable: string }>
    >`
      SELECT table_name, column_name, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND (
          (table_name = 'Program' AND column_name = 'durationMonths')
          OR (table_name = 'Requirement' AND column_name IN ('confidence', 'sourceUrl', 'verifiedAt'))
          OR (table_name = 'Scholarship' AND column_name = 'universityId')
          OR (table_name = 'Deadline' AND column_name IN ('universityId', 'programId', 'scholarshipId'))
          OR (table_name = 'Supervisor' AND column_name IN ('externalKey', 'sourceUrl', 'verifiedAt', 'confidence'))
        )
    `;

    const keys = columns.map((row) => `${row.table_name}.${row.column_name}`);
    expect(keys).toEqual(
      expect.arrayContaining([
        "Program.durationMonths",
        "Requirement.confidence",
        "Requirement.sourceUrl",
        "Requirement.verifiedAt",
        "Scholarship.universityId",
        "Deadline.universityId",
        "Deadline.programId",
        "Deadline.scholarshipId",
        "Supervisor.externalKey",
        "Supervisor.sourceUrl",
        "Supervisor.verifiedAt",
        "Supervisor.confidence",
      ]),
    );

    for (const row of columns.filter((item) =>
      ["universityId", "programId", "scholarshipId", "durationMonths"].includes(
        item.column_name,
      ),
    )) {
      expect(row.is_nullable).toBe("YES");
    }
  });

  it("includes new ingestible research entities", async () => {
    const rows = await prisma.$queryRaw<Array<{ enumlabel: string }>>`
      SELECT e.enumlabel
      FROM pg_enum e
      JOIN pg_type t ON e.enumtypid = t.oid
      WHERE t.typname = 'IngestEntity'
    `;
    const labels = rows.map((row) => row.enumlabel);
    expect(labels).toEqual(
      expect.arrayContaining([
        "SUPERVISOR",
        "LAB",
        "PUBLICATION",
        "RESEARCH_AREA",
        "RESEARCH_IDEA",
        "OUTREACH_ATTEMPT",
        "COMMUNITY",
        "TIP",
      ]),
    );
  });

  it("can query empty research tables", async () => {
    await expect(prisma.university.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.program.count()).resolves.toBeGreaterThanOrEqual(0);
  });
});
