import { describe, expect, it } from "vitest";
import { columnIdsByStatus, isOverdue, moveId, positionsForOrder } from "@/lib/kanban";
import { documentProgressLabel } from "@/lib/document-meta";
import { pipelineColumnId } from "@/lib/pipeline";

describe("kanban helpers", () => {
  it("reorders ids and assigns positions", () => {
    const moved = moveId(
      { TODO: ["A", "B", "C"], IN_PROGRESS: [] },
      "C",
      "TODO",
      "TODO",
      1,
    );
    expect(moved.TODO).toEqual(["A", "C", "B"]);
    expect(positionsForOrder(moved.TODO)).toEqual([
      { id: "A", position: 0 },
      { id: "C", position: 1 },
      { id: "B", position: 2 },
    ]);
  });

  it("moves a task between columns", () => {
    const moved = moveId(
      { TODO: ["sop"], IN_PROGRESS: ["ielts"] },
      "sop",
      "TODO",
      "IN_PROGRESS",
      0,
    );
    expect(moved.TODO).toEqual([]);
    expect(moved.IN_PROGRESS).toEqual(["sop", "ielts"]);
  });

  it("groups tasks by status and position", () => {
    expect(
      columnIdsByStatus(
        [
          { id: "b", status: "TODO", position: 1 },
          { id: "a", status: "TODO", position: 0 },
        ],
        ["TODO"],
      ).TODO,
    ).toEqual(["a", "b"]);
  });

  it("marks overdue dates unless the task is done", () => {
    expect(isOverdue("2020-01-01", "TODO", new Date("2026-12-31"))).toBe(true);
    expect(isOverdue("2020-01-01", "DONE", new Date("2026-12-31"))).toBe(false);
  });
});

describe("document and pipeline helpers", () => {
  it("formats verified document progress", () => {
    expect(documentProgressLabel(2, 5)).toBe("2/5 documents complete (40%)");
  });

  it("groups outcome stages into one pipeline column", () => {
    expect(pipelineColumnId("OFFER")).toBe("OUTCOME");
    expect(pipelineColumnId("PREPARING")).toBe("PREPARING");
  });
});
