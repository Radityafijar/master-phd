import Link from "next/link";
import { requireOwnerPage } from "@/lib/owner-page";
import { listSupervisorsDetailed } from "@/lib/queries/supervisors";
import { PageHeader } from "@/components/ui/page-header";
import { SupervisorPipeline } from "@/components/supervisors/supervisor-pipeline";

export default async function SupervisorPipelinePage() {
  await requireOwnerPage();
  const supervisors = await listSupervisorsDetailed();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Pipeline Supervisor"
        description="Geser kartu untuk mengubah status outreach sesuai alur yang diizinkan."
        actions={
          <Link
            href="/supervisors"
            className="inline-flex rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Daftar
          </Link>
        }
      />
      <SupervisorPipeline
        initialSupervisors={supervisors.map((supervisor) => ({
          id: supervisor.id,
          name: supervisor.name,
          outreachStatus: supervisor.outreachStatus,
          universityName: supervisor.university?.name ?? null,
        }))}
      />
    </section>
  );
}
