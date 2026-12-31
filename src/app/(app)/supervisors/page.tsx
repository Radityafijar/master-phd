import { requireOwnerPage } from "@/lib/owner-page";
import { listSupervisors } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";

export default async function SupervisorsPage() {
  await requireOwnerPage();
  const supervisors = await listSupervisors();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Supervisor Outreach"
        description="Daftar supervisor, lab, dan status kontak dari model riset. CRUD dan workflow menyusul pada issue #43–#44."
      />
      {supervisors.length === 0 ? (
        <EmptyState
          title="Belum ada supervisor"
          description="Data supervisor akan tampil setelah seed atau ingest riset."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {supervisors.map((supervisor) => (
            <Card key={supervisor.id}>
              <h2 className="font-semibold text-slate-900">{supervisor.name}</h2>
              <p className="mt-1 text-sm text-slate-600">
                {supervisor.university?.name ?? "Universitas belum tertaut"}
                {supervisor.lab ? ` · ${supervisor.lab.name}` : ""}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                {supervisor.outreachStatus} · menerima mahasiswa: {supervisor.acceptingStudents}
                {supervisor.rankingScore != null ? ` · skor ${supervisor.rankingScore}` : ""}
              </p>
              {supervisor.fitNote ? (
                <p className="mt-2 text-sm text-slate-600">{supervisor.fitNote}</p>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
