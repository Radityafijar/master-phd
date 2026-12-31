-- AlterEnum
ALTER TYPE "Confidence" ADD VALUE 'MEDIUM_CONTACTED';

-- AlterEnum
ALTER TYPE "IngestEntity" ADD VALUE 'SUPERVISOR';

-- AlterTable
ALTER TABLE "Deadline" ADD COLUMN     "universityId" TEXT;

-- AlterTable
ALTER TABLE "Program" ADD COLUMN     "durationMonths" INTEGER;

-- AlterTable
ALTER TABLE "Requirement" ADD COLUMN     "confidence" "Confidence" NOT NULL DEFAULT 'UNVERIFIED';

-- AlterTable
ALTER TABLE "Scholarship" ADD COLUMN     "universityId" TEXT;

-- AlterTable
ALTER TABLE "Supervisor" ADD COLUMN     "confidence" "Confidence" NOT NULL DEFAULT 'UNVERIFIED',
ADD COLUMN     "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'APPROVED',
ADD COLUMN     "sourceUrl" TEXT,
ADD COLUMN     "verifiedAt" TIMESTAMP(3);

-- AddForeignKey
ALTER TABLE "Scholarship" ADD CONSTRAINT "Scholarship_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deadline" ADD CONSTRAINT "Deadline_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University"("id") ON DELETE SET NULL ON UPDATE CASCADE;
