import { getCurrentUser } from "@/lib/auth";
import { listApplications } from "@/lib/queries/later";
import { listPrograms } from "@/lib/queries/programs";
import { PageHeader } from "@/components/ui/page-header";
import { ApplicationPipeline } from "@/components/applications/application-pipeline";
import { ViewerReadOnlyNotice } from "@/components/ui/viewer-notice";

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const programId = Array.isArray(params.programId)
    ? params.programId[0]
    : params.programId;
  const [user, applications, programs] = await Promise.all([
    getCurrentUser(),
    listApplications(),
    listPrograms(),
  ]);
  const canMutate = user?.role === "OWNER";

  return (
    <section className="space-y-6">
      <PageHeader
        title="Pipeline Aplikasi"
        description="Aplikasi dikelompokkan menurut tahap. Geser kartu untuk mengubah tahap."
      />
      {user?.role === "VIEWER" ? <ViewerReadOnlyNotice pageName="Pipeline Aplikasi" /> : null}
      <ApplicationPipeline
        key={applications.map((item) => `${item.id}:${item.stage}`).join("|")}
        initialApplications={applications.map((item) => ({
          id: item.id,
          stage: item.stage,
          intake: item.intake,
          fundingPlan: item.fundingPlan,
          programName: item.program.name,
          universityName: item.program.university.name,
        }))}
        programs={programs.map((program) => ({
          id: program.id,
          name: program.name,
          universityName: program.university.name,
          targetIntake: program.targetIntake,
        }))}
        canMutate={canMutate}
        defaultProgramId={programId}
      />
    </section>
  );
}
