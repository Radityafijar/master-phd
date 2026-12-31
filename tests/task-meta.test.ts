import { describe, expect, it } from "vitest";
import {
  isTaskPriority,
  isTaskStatus,
  parseStatusFilter,
} from "@/lib/task-meta";

describe("task metadata", () => {
  it("accepts known statuses and priorities", () => {
    expect(isTaskStatus("IN_PROGRESS")).toBe(true);
    expect(isTaskStatus("ARCHIVED")).toBe(false);
    expect(isTaskPriority("P1")).toBe(true);
    expect(isTaskPriority("P5")).toBe(false);
  });

  it("parses comma-separated status filters", () => {
    expect(parseStatusFilter("TODO,IN_PROGRESS")).toEqual(["TODO", "IN_PROGRESS"]);
    expect(parseStatusFilter("NOPE")).toBeUndefined();
    expect(parseStatusFilter(null)).toBeUndefined();
  });
});
