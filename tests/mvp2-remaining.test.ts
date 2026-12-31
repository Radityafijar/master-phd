import { describe, expect, it } from "vitest";
import { wouldCreateCycle } from "@/lib/dependencies";
import { barMetrics, ganttRange, taskSpan } from "@/lib/gantt";
import { parseKanbanFilters, taskMatchesKanbanFilters } from "@/lib/kanban-filters";
import { budgetTotals } from "@/lib/budget";
import { buildFamilyMatrix } from "@/lib/family-matrix";
import { categoryProgressLabel, isDocumentOverdue } from "@/lib/document-workflow";
import { dayBefore, deadlineBadgeLabel } from "@/lib/deadline-link";

describe("task dependency cycles", () => {
  it("rejects direct and transitive cycles", () => {
    const edges = [
      { taskId: "A", dependsOnId: "B" },
      { taskId: "B", dependsOnId: "C" },
    ];
    expect(wouldCreateCycle(edges, "B", "A")).toBe(true);
    expect(wouldCreateCycle(edges, "C", "A")).toBe(true);
    expect(wouldCreateCycle(edges, "A", "C")).toBe(false);
    expect(wouldCreateCycle(edges, "A", "A")).toBe(true);
  });
});

describe("gantt positioning", () => {
  it("places a bar on the date axis", () => {
    const today = new Date("2026-12-31T00:00:00.000Z");
    const range = ganttRange(today, 3);
    const span = taskSpan("2027-01-05", "2027-01-10");
    expect(span).not.toBeNull();
    const metrics = barMetrics(span!, range);
    expect(metrics).not.toBeNull();
    expect(metrics!.leftPct).toBeGreaterThan(0);
    expect(metrics!.widthPct).toBeGreaterThan(0);
    expect(range.days).toBeGreaterThan(80);
  });
});

describe("kanban filters", () => {
  it("combines goal and priority with AND", () => {
    const filters = parseKanbanFilters({ goal: "g1", priority: "P1" });
    expect(
      taskMatchesKanbanFilters(
        { priority: "P1", goalId: "g1", applicationId: null, prepModuleId: null },
        filters,
      ),
    ).toBe(true);
    expect(
      taskMatchesKanbanFilters(
        { priority: "P2", goalId: "g1", applicationId: null, prepModuleId: null },
        filters,
      ),
    ).toBe(false);
  });
});

describe("budget and family helpers", () => {
  it("totals categories", () => {
    const totals = budgetTotals([
      { category: "VISA", estimatedIdr: 150 },
      { category: "VISA", estimatedIdr: 100 },
      { category: "TEST_FEES", estimatedIdr: 700 },
    ]);
    expect(totals.total).toBe(950);
    expect(totals.byCategory.find((row) => row.category === "VISA")?.total).toBe(250);
  });

  it("aggregates family support by country", () => {
    const rows = buildFamilyMatrix(
      [
        {
          name: "UNSW",
          shortlistTier: "Target",
          familySupport: "Visa dependen tersedia",
          remoteWorkRule: null,
          university: { country: "Australia" },
        },
        {
          name: "Longlist",
          shortlistTier: "longlist",
          familySupport: "Catatan lain",
          remoteWorkRule: "Remote terbatas",
          university: { country: "Germany" },
        },
      ],
      true,
    );
    expect(rows.map((row) => row.country)).toEqual(["Australia"]);
  });
});

describe("document and deadline helpers", () => {
  it("counts submitted and verified as complete", () => {
    expect(categoryProgressLabel(2, 3)).toBe("2/3 complete (67%)");
  });

  it("marks overdue documents that are not verified", () => {
    expect(isDocumentOverdue("2020-01-01", "IN_PROGRESS", new Date("2026-12-31"))).toBe(true);
    expect(isDocumentOverdue("2020-01-01", "VERIFIED", new Date("2026-12-31"))).toBe(false);
  });

  it("suggests the day before a deadline", () => {
    expect(dayBefore("2027-01-15T00:00:00.000Z")).toBe("2027-01-14");
    expect(deadlineBadgeLabel("KAUST Application", "2027-01-15T00:00:00.000Z", "KAUST MS CS")).toBe(
      "📅 KAUST (15 Jan)",
    );
  });
});
