/*
  Warnings:

  - Added the required column `updatedAt` to the `Supervisor` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "AcceptingStudents" AS ENUM ('YES', 'NO', 'UNKNOWN', 'WAITLIST');

-- CreateEnum
CREATE TYPE "TipCategory" AS ENUM ('SOP', 'INTERVIEW', 'SUPERVISOR_CONTACT', 'FAMILY_LIFE', 'COST', 'TEST_PREP', 'OTHER');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "IngestEntity" ADD VALUE 'LAB';
ALTER TYPE "IngestEntity" ADD VALUE 'PUBLICATION';
ALTER TYPE "IngestEntity" ADD VALUE 'RESEARCH_AREA';
ALTER TYPE "IngestEntity" ADD VALUE 'RESEARCH_IDEA';
ALTER TYPE "IngestEntity" ADD VALUE 'OUTREACH_ATTEMPT';
ALTER TYPE "IngestEntity" ADD VALUE 'COMMUNITY';
ALTER TYPE "IngestEntity" ADD VALUE 'TIP';

-- AlterTable
ALTER TABLE "Supervisor" ADD COLUMN     "acceptingStudents" "AcceptingStudents" NOT NULL DEFAULT 'UNKNOWN',
ADD COLUMN     "contactUrl" TEXT,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "labId" TEXT,
ADD COLUMN     "rankingScore" INTEGER,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "University" ADD COLUMN     "contactPolicyUrl" TEXT,
ADD COLUMN     "outreachRules" TEXT;

-- CreateTable
CREATE TABLE "Lab" (
    "id" TEXT NOT NULL,
    "externalKey" TEXT NOT NULL,
    "universityId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "department" TEXT,
    "researchSummary" TEXT,
    "websiteUrl" TEXT,
    "sourceUrl" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "confidence" "Confidence" NOT NULL DEFAULT 'UNVERIFIED',
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'APPROVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lab_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResearchArea" (
    "id" TEXT NOT NULL,
    "externalKey" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sourceUrl" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "confidence" "Confidence" NOT NULL DEFAULT 'UNVERIFIED',
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'APPROVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResearchArea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Publication" (
    "id" TEXT NOT NULL,
    "externalKey" TEXT NOT NULL,
    "supervisorId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "year" INTEGER,
    "venue" TEXT,
    "url" TEXT,
    "doi" TEXT,
    "sourceUrl" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "confidence" "Confidence" NOT NULL DEFAULT 'UNVERIFIED',
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'APPROVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Publication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgramSupervisor" (
    "programId" TEXT NOT NULL,
    "supervisorId" TEXT NOT NULL,

    CONSTRAINT "ProgramSupervisor_pkey" PRIMARY KEY ("programId","supervisorId")
);

-- CreateTable
CREATE TABLE "SupervisorResearchArea" (
    "supervisorId" TEXT NOT NULL,
    "researchAreaId" TEXT NOT NULL,

    CONSTRAINT "SupervisorResearchArea_pkey" PRIMARY KEY ("supervisorId","researchAreaId")
);

-- CreateTable
CREATE TABLE "LabResearchArea" (
    "labId" TEXT NOT NULL,
    "researchAreaId" TEXT NOT NULL,

    CONSTRAINT "LabResearchArea_pkey" PRIMARY KEY ("labId","researchAreaId")
);

-- CreateTable
CREATE TABLE "ProgramResearchArea" (
    "programId" TEXT NOT NULL,
    "researchAreaId" TEXT NOT NULL,

    CONSTRAINT "ProgramResearchArea_pkey" PRIMARY KEY ("programId","researchAreaId")
);

-- CreateTable
CREATE TABLE "ResearchIdea" (
    "id" TEXT NOT NULL,
    "externalKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    "profileFit" TEXT,
    "supervisorId" TEXT,
    "labId" TEXT,
    "sourceUrl" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "confidence" "Confidence" NOT NULL DEFAULT 'UNVERIFIED',
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'APPROVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResearchIdea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutreachAttempt" (
    "id" TEXT NOT NULL,
    "externalKey" TEXT,
    "supervisorId" TEXT NOT NULL,
    "applicationId" TEXT,
    "channel" TEXT,
    "status" "OutreachStatus" NOT NULL DEFAULT 'EMAIL_SENT',
    "contactedAt" TIMESTAMP(3) NOT NULL,
    "repliedAt" TIMESTAMP(3),
    "replySummary" TEXT,
    "notes" TEXT,
    "sourceUrl" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "confidence" "Confidence" NOT NULL DEFAULT 'UNVERIFIED',
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'APPROVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OutreachAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Community" (
    "id" TEXT NOT NULL,
    "externalKey" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" TEXT,
    "url" TEXT,
    "country" TEXT,
    "notes" TEXT,
    "sourceUrl" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "confidence" "Confidence" NOT NULL DEFAULT 'UNVERIFIED',
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'APPROVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Community_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tip" (
    "id" TEXT NOT NULL,
    "externalKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "category" "TipCategory" NOT NULL DEFAULT 'OTHER',
    "author" TEXT,
    "language" TEXT,
    "universityId" TEXT,
    "programId" TEXT,
    "scholarshipId" TEXT,
    "communityId" TEXT,
    "sourceUrl" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "confidence" "Confidence" NOT NULL DEFAULT 'UNVERIFIED',
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'APPROVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tip_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Lab_externalKey_key" ON "Lab"("externalKey");

-- CreateIndex
CREATE UNIQUE INDEX "ResearchArea_externalKey_key" ON "ResearchArea"("externalKey");

-- CreateIndex
CREATE UNIQUE INDEX "Publication_externalKey_key" ON "Publication"("externalKey");

-- CreateIndex
CREATE UNIQUE INDEX "ResearchIdea_externalKey_key" ON "ResearchIdea"("externalKey");

-- CreateIndex
CREATE UNIQUE INDEX "OutreachAttempt_externalKey_key" ON "OutreachAttempt"("externalKey");

-- CreateIndex
CREATE UNIQUE INDEX "Community_externalKey_key" ON "Community"("externalKey");

-- CreateIndex
CREATE UNIQUE INDEX "Tip_externalKey_key" ON "Tip"("externalKey");

-- AddForeignKey
ALTER TABLE "Lab" ADD CONSTRAINT "Lab_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Supervisor" ADD CONSTRAINT "Supervisor_labId_fkey" FOREIGN KEY ("labId") REFERENCES "Lab"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Publication" ADD CONSTRAINT "Publication_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "Supervisor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramSupervisor" ADD CONSTRAINT "ProgramSupervisor_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramSupervisor" ADD CONSTRAINT "ProgramSupervisor_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "Supervisor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupervisorResearchArea" ADD CONSTRAINT "SupervisorResearchArea_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "Supervisor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupervisorResearchArea" ADD CONSTRAINT "SupervisorResearchArea_researchAreaId_fkey" FOREIGN KEY ("researchAreaId") REFERENCES "ResearchArea"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabResearchArea" ADD CONSTRAINT "LabResearchArea_labId_fkey" FOREIGN KEY ("labId") REFERENCES "Lab"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabResearchArea" ADD CONSTRAINT "LabResearchArea_researchAreaId_fkey" FOREIGN KEY ("researchAreaId") REFERENCES "ResearchArea"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramResearchArea" ADD CONSTRAINT "ProgramResearchArea_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramResearchArea" ADD CONSTRAINT "ProgramResearchArea_researchAreaId_fkey" FOREIGN KEY ("researchAreaId") REFERENCES "ResearchArea"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResearchIdea" ADD CONSTRAINT "ResearchIdea_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "Supervisor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResearchIdea" ADD CONSTRAINT "ResearchIdea_labId_fkey" FOREIGN KEY ("labId") REFERENCES "Lab"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutreachAttempt" ADD CONSTRAINT "OutreachAttempt_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "Supervisor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutreachAttempt" ADD CONSTRAINT "OutreachAttempt_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tip" ADD CONSTRAINT "Tip_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tip" ADD CONSTRAINT "Tip_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tip" ADD CONSTRAINT "Tip_scholarshipId_fkey" FOREIGN KEY ("scholarshipId") REFERENCES "Scholarship"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tip" ADD CONSTRAINT "Tip_communityId_fkey" FOREIGN KEY ("communityId") REFERENCES "Community"("id") ON DELETE SET NULL ON UPDATE CASCADE;
