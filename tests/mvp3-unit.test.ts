import { describe, expect, it } from "vitest";
import { IELTS_ACCEPTANCE_CHECKLIST, checklistForType } from "@/lib/prep-checklists";
import { formatChecklistProgress, toDbPrepType, fromDbPrepType } from "@/lib/prep-meta";
import { focusOptionsForType } from "@/lib/study-focus";
import { validateMockTestScores } from "@/lib/score-validation";
import { lastNWeeks, weekRangeFor } from "@/lib/weekly-hours";
import { detectGreStatus, extractGreMinimumScore } from "@/lib/gre-detection";
import { canTransition, isFollowUpOverdue } from "@/lib/outreach-workflow";
import { toChartData } from "@/lib/chart-data";

describe("prep checklists and types", () => {
  it("maps LOR_COORDINATION onto the existing LOR enum", () => {
    expect(toDbPrepType("LOR_COORDINATION")).toBe("LOR");
    expect(fromDbPrepType("LOR")).toBe("LOR_COORDINATION");
  });

  it("loads the IELTS acceptance checklist", () => {
    expect(checklistForType("IELTS")).toEqual([...IELTS_ACCEPTANCE_CHECKLIST]);
    expect(formatChecklistProgress(1, 8)).toBe("1/8 (12%)");
  });
});

describe("study focus options", () => {
  it("returns IELTS and GRE focus lists", () => {
    expect(focusOptionsForType("IELTS")).toEqual([
      "Reading",
      "Writing",
      "Listening",
      "Speaking",
      "Vocabulary",
      "General",
    ]);
    expect(focusOptionsForType("GRE")).toEqual([
      "Verbal",
      "Quant",
      "AWA",
      "Vocabulary",
      "General",
    ]);
  });
});

describe("score validation", () => {
  it("rejects out-of-range IELTS and GRE scores", () => {
    expect(
      validateMockTestScores({
        testType: "IELTS",
        overall: 6.5,
        sectionScores: { listening: 10 },
      }),
    ).toEqual({ ok: false, error: "IELTS band score must be 0-9" });
    expect(
      validateMockTestScores({
        testType: "GRE",
        sectionScores: { verbal: 180, quant: 160, awa: 4 },
      }),
    ).toEqual({ ok: false, error: "GRE Verbal score must be 130-170" });
  });
});

describe("weekly hours", () => {
  it("uses Monday-Sunday weeks in WIB", () => {
    const thursday = new Date("2026-12-31T05:00:00.000Z");
    const week = weekRangeFor(thursday);
    expect(week.monday).toBe("2026-12-28");
    expect(week.sunday).toBe("2027-01-03");
    expect(week.label).toBe("Dec 28-Jan 3");
    expect(lastNWeeks(8, thursday)).toHaveLength(8);
  });
});

describe("GRE detection", () => {
  it("classifies required, optional, and absent GRE text", () => {
    expect(detectGreStatus([{ requirement: "GRE required" }])).toBe("required");
    expect(detectGreStatus([{ requirement: "GRE recommended" }])).toBe("optional");
    expect(detectGreStatus([{ requirement: "GRE optional" }])).toBe("optional");
    expect(detectGreStatus([{ requirement: "GRE not required" }])).toBeNull();
    expect(detectGreStatus([{ requirement: "No GRE" }])).toBeNull();
    expect(detectGreStatus([{ requirement: "IELTS 7.0" }])).toBeNull();
    expect(extractGreMinimumScore(["GRE required, Quant minimum 150"])).toBe("150");
  });
});

describe("outreach workflow", () => {
  it("allows only the documented transitions", () => {
    expect(canTransition("NOT_CONTACTED", "EMAIL_SENT")).toBe(true);
    expect(canTransition("NOT_CONTACTED", "DECLINED")).toBe(false);
    expect(canTransition("EMAIL_SENT", "FOLLOW_UP_SENT")).toBe(true);
    expect(canTransition("INTERVIEW_SCHEDULED", "DECLINED")).toBe(false);
  });

  it("flags follow-up overdue after 14 days", () => {
    const now = new Date("2027-01-20T00:00:00.000Z");
    expect(
      isFollowUpOverdue("EMAIL_SENT", new Date("2027-01-01T00:00:00.000Z"), now),
    ).toBe(true);
    expect(
      isFollowUpOverdue("EMAIL_SENT", new Date("2027-01-10T00:00:00.000Z"), now),
    ).toBe(false);
  });
});

describe("chart data", () => {
  it("sorts mock tests by date ascending", () => {
    const points = toChartData([
      { takenAt: "2027-02-01", overall: 6.5, sectionScores: { listening: 7 } },
      { takenAt: "2027-01-01", overall: 6.0, sectionScores: { listening: 6 } },
    ]);
    expect(points.map((point) => point.date)).toEqual(["2027-01-01", "2027-02-01"]);
  });
});
