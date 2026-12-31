import Link from "next/link";
import { requireOwnerPage } from "@/lib/owner-page";
import { listApplications } from "@/lib/queries/later";
import { listPrograms } from "@/lib/queries/programs";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { ApplicationForm } from "@/components/applications/application-form";
import { APPLICATION_STAGES, STAGE_LABELS } from "@/lib/application-stages";

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwnerPage();
  const params = await searchParams;
  const programId = Array.isArray(params.programId)
    ? params.programId[0]
    : params.programId;
  const [applications, programs] = await Promise.all([
    listApplications(),
    listPrograms(),
  ]);

  return (
    <section className="space-y-6">
      <PageHeader
        title="Pipeline Aplikasi"
        description="Aplikasi dikelompokkan menurut tahap. Setiap perpindahan tahap dicatat di riwayat."
      />
      <ApplicationForm
        defaultProgramId={programId}
        programs={programs.map((program) => ({
          id: program.id,
          name: program.name,
          universityName: program.university.name,
          targetIntake: program.targetIntake,
        }))}
      />
      {applications.length === 0 ? (
        <EmptyState
          title="Belum ada aplikasi"
          description="Buat aplikasi dari program shortlist untuk mulai pipeline."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {APPLICATION_STAGES.map((stage) => {
            const items = applications.filter((item) => item.stage === stage);
            if (items.length === 0) return null;
            return (
              <Card key={stage}>
                <h2 className="text-sm font-semibold">
                  {STAGE_LABELS[stage]} · {items.length}
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {items.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/applications/${item.id}`}
                        className="font-medium text-indigo-700 hover:underline"
                      >
                        {item.program.name}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {item.program.university.name} · {item.intake ?? "—"} ·{" "}
                        {item.fundingPlan ?? "—"}
                      </p>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
