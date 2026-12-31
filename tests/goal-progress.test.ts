import { describe, expect, it } from "vitest";
import { goalProgress } from "@/lib/goal-progress";

describe("goal progress", () => {
  it("formats completed milestone counts", () => {
    expect(
      goalProgress([
        { status: "COMPLETED" },
        { status: "COMPLETED" },
        { status: "NOT_STARTED" },
        { status: "IN_PROGRESS" },
      ]),
    ).toEqual({
      completed: 2,
      total: 4,
      percent: 50,
      label: "2/4 milestones (50%)",
    });
  });

  it("returns zero progress when there are no milestones", () => {
    expect(goalProgress([])).toEqual({
      completed: 0,
      total: 0,
      percent: 0,
      label: "0/0 milestones (0%)",
    });
  });
});
