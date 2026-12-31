import Link from "next/link";
import { Suspense } from "react";
import { requireOwnerPage } from "@/lib/owner-page";
import { listSupervisorsDetailed, listUniversityOptions } from "@/lib/queries/supervisors";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { SupervisorCard } from "@/components/supervisors/supervisor-card";
import { SupervisorFilters } from "@/components/supervisors/supervisor-filters";
import { SupervisorForm } from "@/components/supervisors/supervisor-form";

export default async function SupervisorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwnerPage();
  const params = await searchParams;
  const status = Array.isArray(params.status) ? params.status[0] : params.status;
  const [supervisors, universities] = await Promise.all([
    listSupervisorsDetailed(status),
    listUniversityOptions(),
  ]);

  return (
    <section className="space-y-6">
      <PageHeader
        title="Supervisor Outreach"
        description="Lacak calon supervisor, kecocokan riset, dan status kontak."
        actions={
          <Link
            href="/supervisors/pipeline"
            className="inline-flex rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Pipeline
          </Link>
        }
      />
      <SupervisorForm universities={universities} />
      <Suspense>
        <SupervisorFilters />
      </Suspense>
      {supervisors.length === 0 ? (
        <EmptyState
          title="Belum ada supervisor"
          description="Tambah supervisor atau ubah filter status."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {supervisors.map((supervisor) => (
            <SupervisorCard
              key={supervisor.id}
              supervisor={{
                id: supervisor.id,
                name: supervisor.name,
                department: supervisor.department,
                researchAreas: supervisor.researchAreas,
                profileUrl: supervisor.profileUrl,
                fitNote: supervisor.fitNote,
                outreachStatus: supervisor.outreachStatus,
                lastContactAt: supervisor.lastContactAt,
                nextAction: supervisor.nextAction,
                university: supervisor.university
                  ? { id: supervisor.university.id, name: supervisor.university.name }
                  : null,
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
