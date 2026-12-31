import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaClient, type Confidence, type WindowTag } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

type SeedUniversity = {
  externalKey: string;
  name: string;
  country: string;
  region: string | null;
  city: string | null;
  officialUrl: string | null;
  confidence: Confidence;
};

type SeedProgram = {
  externalKey: string;
  universityKey: string;
  name: string;
  level: string;
  field: string;
  targetIntake?: string | null;
  windowTag: WindowTag;
  deadline?: string | null;
  deadlineBasis?: string | null;
  priority?: string | null;
  shortlistTier?: string;
  fundingPriority?: number | null;
  fundingCategory?: string | null;
  primaryNonLpdpFunding?: string | null;
  fundingScoreAdjustment?: number | null;
  englishReq?: string | null;
  tuitionNote?: string | null;
  sourceUrl?: string | null;
  verifiedAt?: string | null;
  confidence: Confidence;
};

type SeedScholarship = {
  externalKey: string;
  name: string;
  provider?: string | null;
  targetCountries?: string | null;
  levels?: string | null;
  targetIntake?: string | null;
  windowTag: WindowTag;
  openDate?: string | null;
  deadline?: string | null;
  deadlineBasis?: string | null;
  fundingPriority?: number | null;
  fundingCategory?: string | null;
  tuitionCoverage?: string | null;
  livingStipend?: string | null;
  familyAllowance?: string | null;
  otherBenefits?: string | null;
  bondOrWorkRule?: string | null;
  sourceUrl?: string | null;
  confidence: Confidence;
};

type SeedDeadline = {
  externalKey: string;
  date: string;
  title: string;
  category?: string | null;
  relatedKey?: string | null;
  programKey?: string | null;
  scholarshipKey?: string | null;
  windowTag: WindowTag;
  fundingPriority?: number | null;
  dateBasis?: string | null;
  sourceUrl?: string | null;
  confidence: Confidence;
};

type SeedRequirement = {
  externalKey: string;
  programKey: string;
  requirement: string;
  mandatory: boolean;
  status: string;
  sourceUrl?: string | null;
};

type SeedFile = {
  universities: SeedUniversity[];
  programs: SeedProgram[];
  scholarships: SeedScholarship[];
  programScholarships: { programKey: string; scholarshipKey: string }[];
  deadlines: SeedDeadline[];
  requirements: SeedRequirement[];
};

function parseDate(value?: string | null): Date | null {
  return value ? new Date(`${value}T00:00:00.000Z`) : null;
}

async function upsertUsers() {
  const ownerEmail = process.env.OWNER_EMAIL;
  const ownerPassword = process.env.OWNER_INITIAL_PASSWORD;
  if (ownerEmail && ownerPassword) {
    const ownerHash = await hashPassword(ownerPassword);
    await prisma.user.upsert({
      where: { email: ownerEmail },
      update: { name: "Owner", role: "OWNER", passwordHash: ownerHash },
      create: {
        email: ownerEmail,
        name: "Owner",
        role: "OWNER",
        passwordHash: ownerHash,
      },
    });
  }

  const viewerEmail = process.env.VIEWER_EMAIL;
  const viewerPassword = process.env.VIEWER_INITIAL_PASSWORD;
  if (viewerEmail && viewerPassword) {
    const viewerHash = await hashPassword(viewerPassword);
    await prisma.user.upsert({
      where: { email: viewerEmail },
      update: { name: "Viewer", role: "VIEWER", passwordHash: viewerHash },
      create: {
        email: viewerEmail,
        name: "Viewer",
        role: "VIEWER",
        passwordHash: viewerHash,
      },
    });
  }
}

async function main() {
  const seedPath = resolve(process.cwd(), "seed/seed-data.json");
  const data = JSON.parse(readFileSync(seedPath, "utf8")) as SeedFile;

  await upsertUsers();

  for (const university of data.universities) {
    await prisma.university.upsert({
      where: { externalKey: university.externalKey },
      update: {
        name: university.name,
        country: university.country,
        region: university.region,
        city: university.city,
        officialUrl: university.officialUrl,
        confidence: university.confidence,
        reviewStatus: "APPROVED",
      },
      create: {
        externalKey: university.externalKey,
        name: university.name,
        country: university.country,
        region: university.region,
        city: university.city,
        officialUrl: university.officialUrl,
        confidence: university.confidence,
        reviewStatus: "APPROVED",
      },
    });
  }

  const universities = await prisma.university.findMany();
  const universityIdByKey = new Map(
    universities.map((item) => [item.externalKey, item.id]),
  );

  for (const program of data.programs) {
    const universityId = universityIdByKey.get(program.universityKey);
    if (!universityId) {
      throw new Error(`Unknown university ${program.universityKey}`);
    }

    const payload = {
      universityId,
      name: program.name,
      level: program.level,
      field: program.field,
      targetIntake: program.targetIntake ?? null,
      windowTag: program.windowTag,
      deadline: parseDate(program.deadline),
      deadlineBasis: program.deadlineBasis ?? null,
      priority: program.priority ?? null,
      shortlistTier: program.shortlistTier ?? "longlist",
      fundingPriority: program.fundingPriority ?? null,
      fundingCategory: program.fundingCategory ?? null,
      primaryNonLpdpFunding: program.primaryNonLpdpFunding ?? null,
      fundingScoreAdjustment: program.fundingScoreAdjustment ?? null,
      englishReq: program.englishReq ?? null,
      tuitionNote: program.tuitionNote ?? null,
      sourceUrl: program.sourceUrl ?? null,
      verifiedAt: parseDate(program.verifiedAt),
      confidence: program.confidence,
      reviewStatus: "APPROVED" as const,
    };

    await prisma.program.upsert({
      where: { externalKey: program.externalKey },
      update: payload,
      create: { externalKey: program.externalKey, ...payload },
    });
  }

  for (const scholarship of data.scholarships) {
    const payload = {
      name: scholarship.name,
      provider: scholarship.provider ?? null,
      targetCountries: scholarship.targetCountries ?? null,
      levels: scholarship.levels ?? null,
      targetIntake: scholarship.targetIntake ?? null,
      windowTag: scholarship.windowTag,
      openDate: parseDate(scholarship.openDate),
      deadline: parseDate(scholarship.deadline),
      deadlineBasis: scholarship.deadlineBasis ?? null,
      fundingPriority: scholarship.fundingPriority ?? null,
      fundingCategory: scholarship.fundingCategory ?? null,
      tuitionCoverage: scholarship.tuitionCoverage ?? null,
      livingStipend: scholarship.livingStipend ?? null,
      familyAllowance: scholarship.familyAllowance ?? null,
      otherBenefits: scholarship.otherBenefits ?? null,
      bondOrWorkRule: scholarship.bondOrWorkRule ?? null,
      sourceUrl: scholarship.sourceUrl ?? null,
      confidence: scholarship.confidence,
      reviewStatus: "APPROVED" as const,
    };

    await prisma.scholarship.upsert({
      where: { externalKey: scholarship.externalKey },
      update: payload,
      create: { externalKey: scholarship.externalKey, ...payload },
    });
  }

  const programs = await prisma.program.findMany();
  const scholarships = await prisma.scholarship.findMany();
  const programIdByKey = new Map(programs.map((item) => [item.externalKey, item.id]));
  const scholarshipIdByKey = new Map(
    scholarships.map((item) => [item.externalKey, item.id]),
  );

  for (const link of data.programScholarships) {
    const programId = programIdByKey.get(link.programKey);
    const scholarshipId = scholarshipIdByKey.get(link.scholarshipKey);
    if (!programId || !scholarshipId) {
      throw new Error(`Invalid program-scholarship link ${link.programKey}`);
    }

    await prisma.programScholarship.upsert({
      where: {
        programId_scholarshipId: { programId, scholarshipId },
      },
      update: {},
      create: { programId, scholarshipId },
    });
  }

  for (const deadline of data.deadlines) {
    const payload = {
      date: parseDate(deadline.date)!,
      title: deadline.title,
      category: deadline.category ?? null,
      relatedKey: deadline.relatedKey ?? null,
      programId: deadline.programKey
        ? (programIdByKey.get(deadline.programKey) ?? null)
        : null,
      scholarshipId: deadline.scholarshipKey
        ? (scholarshipIdByKey.get(deadline.scholarshipKey) ?? null)
        : null,
      windowTag: deadline.windowTag,
      fundingPriority: deadline.fundingPriority ?? null,
      dateBasis: deadline.dateBasis ?? null,
      sourceUrl: deadline.sourceUrl ?? null,
      confidence: deadline.confidence,
      reviewStatus: "APPROVED" as const,
    };

    await prisma.deadline.upsert({
      where: { externalKey: deadline.externalKey },
      update: payload,
      create: { externalKey: deadline.externalKey, ...payload },
    });
  }

  for (const requirement of data.requirements) {
    const programId = programIdByKey.get(requirement.programKey) ?? null;
    const payload = {
      programId,
      requirement: requirement.requirement,
      mandatory: requirement.mandatory,
      status: requirement.status,
      sourceUrl: requirement.sourceUrl ?? null,
      reviewStatus: "APPROVED" as const,
    };

    await prisma.requirement.upsert({
      where: { externalKey: requirement.externalKey },
      update: payload,
      create: { externalKey: requirement.externalKey, ...payload },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
