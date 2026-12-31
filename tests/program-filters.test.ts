import { describe, expect, it } from "vitest";
import {
  matchesProgramFilters,
  type ProgramListItem,
} from "@/lib/queries/programs";

const programs: ProgramListItem[] = [
  {
    id: "1",
    externalKey: "A",
    name: "UNSW",
    level: "MS",
    field: "IT",
    windowTag: "IN_WINDOW",
    shortlistTier: "Target",
    fundingPriority: 2,
    university: { name: "UNSW", country: "Australia" },
  },
  {
    id: "2",
    externalKey: "B",
    name: "KAUST",
    level: "MS",
    field: "CS",
    windowTag: "FALL_2028",
    shortlistTier: "Reach",
    fundingPriority: 1,
    university: { name: "KAUST", country: "Saudi Arabia" },
  },
  {
    id: "3",
    externalKey: "C",
    name: "LPDP path",
    level: "MS",
    field: "CS",
    windowTag: "DEPRIORITIZED_EARLY_2027",
    shortlistTier: "fallback (LPDP)",
    fundingPriority: 6,
    university: { name: "TU Delft", country: "Netherlands" },
  },
];

describe("program filters", () => {
  it("hides deprioritized programs by default", () => {
    const visible = programs.filter((program) => matchesProgramFilters(program, {}));
    expect(visible).toHaveLength(2);
  });

  it("filters by country and funding priority together", () => {
    const visible = programs.filter((program) =>
      matchesProgramFilters(program, {
        country: "Australia",
        fundingPriority: "2",
        showDeprioritized: true,
      }),
    );
    expect(visible).toHaveLength(1);
    expect(visible[0]?.name).toBe("UNSW");
  });

  it("hides LPDP fallback programs", () => {
    const visible = programs.filter((program) =>
      matchesProgramFilters(program, {
        showDeprioritized: true,
        hideLpdpFallback: true,
      }),
    );
    expect(visible.every((program) => (program.fundingPriority ?? 0) < 5)).toBe(true);
  });
});
