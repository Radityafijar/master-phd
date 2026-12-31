import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwnerPage } from "@/lib/owner-page";
import { getSupervisorById, listUniversityOptions } from "@/lib/queries/supervisors";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { SetBreadcrumbLabel } from "@/components/layout/set-breadcrumb-label";
import { SupervisorForm } from "@/components/supervisors/supervisor-form";
import { SupervisorCard } from "@/components/supervisors/supervisor-card";

export default async function SupervisorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwnerPage();
  const { id } = await params;
  const [supervisor, universities] = await Promise.all([
    getSupervisorById(id),
    listUniversityOptions(),
  ]);
  if (!supervisor) {
    notFound();
  }

  const programLink = supervisor.programs[0]?.program.id
    ? `/programs/${supervisor.programs[0].program.id}`
    : supervisor.university
      ? `/programs?universityId=${supervisor.university.id}`
      : "/programs";

  return (
    <section className="space-y-6">
      <SetBreadcrumbLabel label={supervisor.name} />
      <PageHeader
        title={supervisor.name}
        description={supervisor.university?.name ?? "Universitas belum tertaut"}
      />
      <SupervisorCard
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
      <Card>
        <h2 className="font-semibold">Universitas</h2>
        {supervisor.university ? (
          <Link href={programLink} className="mt-2 inline-block text-sm text-indigo-700 hover:underline">
            {supervisor.university.name}
          </Link>
        ) : (
          <p className="mt-2 text-sm text-slate-600">Belum tertaut ke universitas.</p>
        )}
      </Card>
      <Card>
        <h2 className="font-semibold">Research Fit</h2>
        <p className="mt-2 text-sm text-slate-700">{supervisor.fitNote ?? "Belum ada catatan."}</p>
      </Card>
      <SupervisorForm
        universities={universities}
        supervisor={{
          id: supervisor.id,
          name: supervisor.name,
          universityId: supervisor.universityId,
          department: supervisor.department,
          researchAreas: supervisor.researchAreas,
          email: supervisor.email,
          profileUrl: supervisor.profileUrl,
          fitNote: supervisor.fitNote,
        }}
      />
    </section>
  );
}
