import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";

describe("seed data", () => {
  it("seeds representative research data and stays idempotent", async () => {
    execSync("npx prisma db seed", { stdio: "pipe", env: process.env });

    const universities = await prisma.university.findMany();
    expect(universities.length).toBeGreaterThanOrEqual(15);
    for (const university of universities) {
      expect(university.externalKey).toBeTruthy();
      expect(university.name).toBeTruthy();
      expect(university.country).toBeTruthy();
      expect(university.region).toBeTruthy();
    }

    const programs = await prisma.program.findMany({ include: { university: true } });
    expect(programs.length).toBeGreaterThanOrEqual(20);
    for (const program of programs) {
      expect(program.externalKey).toBeTruthy();
      expect(program.universityId).toBeTruthy();
      expect(program.name).toBeTruthy();
      expect(program.level).toBeTruthy();
      expect(program.field).toBeTruthy();
      expect(program.fundingPriority).not.toBeNull();
      expect(program.university.id).toBe(program.universityId);
    }

    const scholarships = await prisma.scholarship.findMany();
    expect(scholarships.length).toBeGreaterThanOrEqual(10);
    expect(
      scholarships.find((item) => item.name === "KAUST Fellowship")?.fundingPriority,
    ).toBe(1);
    expect(scholarships.find((item) => item.name === "LPDP")?.fundingPriority).toBe(6);
    expect(
      scholarships.find((item) => item.name === "Australia Awards")?.universityId,
    ).toBeNull();

    const byPriority = (priority: number) =>
      scholarships
        .filter((item) => item.fundingPriority === priority)
        .map((item) => item.name);

    expect(byPriority(1).join(" ")).toMatch(/KAUST/);
    expect(byPriority(1).join(" ")).toMatch(/MBZUAI/);
    expect(byPriority(1).join(" ")).toMatch(/QU/);
    expect(byPriority(1).join(" ")).toMatch(/Khalifa/);
    expect(byPriority(2).join(" ")).toMatch(/Australia Awards/);
    expect(byPriority(2).join(" ")).toMatch(/Swedish Institute/);
    expect(byPriority(2).join(" ")).toMatch(/Erasmus Mundus/);
    expect(byPriority(3).join(" ")).toMatch(/van Effen/);
    expect(byPriority(3).join(" ")).toMatch(/ETH/);
    expect(byPriority(3).join(" ")).toMatch(/EPFL/);
    expect(byPriority(4).join(" ")).toMatch(/DTU/);
    expect(byPriority(5)).toContain("BPI");
    expect(byPriority(6)).toContain("LPDP");

    const deadlines = await prisma.deadline.findMany();
    expect(deadlines.length).toBeGreaterThanOrEqual(15);
    for (const deadline of deadlines) {
      expect(deadline.date).toBeTruthy();
      expect(deadline.title).toBeTruthy();
      expect(deadline.windowTag).toBeTruthy();
    }
    expect(
      deadlines
        .filter((item) => item.title.includes("estimasi") || item.dateBasis?.includes("Estimasi"))
        .every((item) => item.confidence === "ESTIMATED_PREVIOUS_CYCLE"),
    ).toBe(true);

    const firstCounts = {
      universities: universities.length,
      programs: programs.length,
      scholarships: scholarships.length,
      deadlines: deadlines.length,
    };

    execSync("npx prisma db seed", { stdio: "pipe", env: process.env });

    expect(await prisma.university.count()).toBe(firstCounts.universities);
    expect(await prisma.program.count()).toBe(firstCounts.programs);
    expect(await prisma.scholarship.count()).toBe(firstCounts.scholarships);
    expect(await prisma.deadline.count()).toBe(firstCounts.deadlines);

    const sampleSupervisor = await prisma.supervisor.findUnique({
      where: { externalKey: "SUP-SAMPLE-KAUST-01" },
      include: { lab: true, publications: true, programs: true },
    });
    expect(sampleSupervisor?.name).toContain("[SAMPLE]");
    expect(sampleSupervisor?.lab?.externalKey).toBe("LAB-SAMPLE-KAUST-CS");
    expect(sampleSupervisor?.publications.length).toBeGreaterThan(0);
    expect(sampleSupervisor?.programs.length).toBeGreaterThan(0);

    const sampleTip = await prisma.tip.findUnique({
      where: { externalKey: "TIP-SAMPLE-SOP" },
      include: { community: true },
    });
    expect(sampleTip?.title).toContain("[SAMPLE]");
    expect(sampleTip?.community?.name).toContain("KAUSTINA");

    const sampleTask = await prisma.task.findFirst({
      where: { title: { contains: "[SAMPLE]" } },
    });
    expect(sampleTask).toBeTruthy();
    const samplePrep = await prisma.prepModule.findFirst({
      where: { title: { contains: "[SAMPLE]" } },
    });
    expect(samplePrep).toBeTruthy();
    const sampleBudget = await prisma.budgetItem.findUnique({
      where: { externalKey: "BUD-SAMPLE-IELTS" },
    });
    expect(sampleBudget?.name).toContain("[SAMPLE]");
    const kaust = await prisma.program.findUnique({
      where: { externalKey: "PRG-KAUST-MS-CS" },
    });
    expect(kaust?.familySupport).toContain("[SAMPLE]");

    const owner = await prisma.user.findUniqueOrThrow({
      where: { email: process.env.OWNER_EMAIL ?? "owner@example.com" },
    });
    const preservedHash = owner.passwordHash;
    await prisma.user.update({
      where: { id: owner.id },
      data: { passwordHash: `${preservedHash}-changed` },
    });
    execSync("npx prisma db seed", { stdio: "pipe", env: process.env });
    const afterReseed = await prisma.user.findUniqueOrThrow({
      where: { id: owner.id },
    });
    expect(afterReseed.passwordHash).toBe(`${preservedHash}-changed`);
    await prisma.user.update({
      where: { id: owner.id },
      data: { passwordHash: preservedHash },
    });
  }, 15000);
});

