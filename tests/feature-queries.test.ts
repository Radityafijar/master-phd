import { describe, expect, it } from "vitest";
import { listPrograms } from "@/lib/queries/programs";
import { listScholarships } from "@/lib/queries/scholarships";
import { listDeadlines } from "@/lib/queries/deadlines";
import { getDashboardData } from "@/lib/queries/dashboard";
import { prisma } from "@/lib/db";

describe("feature queries", () => {
  it("hides deprioritized programs by default and can show them", async () => {
    const hidden = await listPrograms();
    const shown = await listPrograms({ showDeprioritized: true });
    expect(shown.length).toBeGreaterThan(hidden.length);
    expect(hidden.every((program) => program.windowTag !== "DEPRIORITIZED_EARLY_2027")).toBe(
      true,
    );
  });

  it("filters programs by country and funding priority", async () => {
    const australia = await listPrograms({
      country: "Australia",
      showDeprioritized: true,
    });
    expect(australia.length).toBeGreaterThan(0);
    expect(australia.every((program) => program.university.country === "Australia")).toBe(
      true,
    );

    const topFunding = await listPrograms({ fundingPriority: "1,2" });
    expect(topFunding.every((program) => [1, 2].includes(program.fundingPriority ?? -1))).toBe(
      true,
    );
  });

  it("sorts scholarships by funding priority ascending", async () => {
    const scholarships = await listScholarships();
    const priorities = scholarships.map((item) => item.fundingPriority ?? 99);
    expect(priorities).toEqual([...priorities].sort((a, b) => a - b));
    expect(scholarships[0]?.fundingPriority).toBe(1);
    expect(scholarships.at(-1)?.name).toBe("LPDP");
  });

  it("filters scholarships by priority 1,2", async () => {
    const scholarships = await listScholarships({ fundingPriority: "1,2" });
    expect(scholarships.every((item) => [1, 2].includes(item.fundingPriority ?? -1))).toBe(
      true,
    );
  });

  it("lists deadlines chronologically and can filter official ones", async () => {
    const deadlines = await listDeadlines();
    const dates = deadlines.map((item) => item.date.getTime());
    expect(dates).toEqual([...dates].sort((a, b) => a - b));

    const official = await listDeadlines({ officialOnly: true });
    expect(official.every((item) => item.confidence === "HIGH_OFFICIAL")).toBe(true);
  });

  it("aggregates dashboard deadline data", async () => {
    const data = await getDashboardData();
    expect(data.deadlines.length).toBeLessThanOrEqual(5);
    expect(data.applications.total).toBeGreaterThanOrEqual(0);
  });

  it("loads KAUST MS CS with requirements and scholarship", async () => {
    const program = await prisma.program.findUnique({
      where: { externalKey: "PRG-KAUST-MS-CS" },
      include: { requirements: true, scholarships: true },
    });
    expect(program?.name).toBe("KAUST MS CS");
    expect(program?.requirements.length).toBeGreaterThan(0);
    expect(program?.scholarships.length).toBeGreaterThan(0);
  });
});
