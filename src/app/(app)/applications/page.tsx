import { requireOwnerPage } from "@/lib/owner-page";
import { listApplications } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import type { ApplicationStage } from "@prisma/client";

const STAGES: ApplicationStage[] = [
  "RESEARCHING",
  "SHORTLISTED",
  "PREPARING",
  "READY_TO_SUBMIT",
  "SUBMITTED",
  "INTERVIEW",
  "OFFER",
  "WAITLISTED",
  "REJECTED",
  "ACCEPTED",
  "DECLINED",
  "WITHDRAWN",
];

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
  const applications = await listApplications();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Pipeline Aplikasi"
        description="Aplikasi dikelompokkan menurut tahap. CRUD dan riwayat tahap menyusul pada issue #29–#31."
      />
      {programId ? (
        <p className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
          Pembuatan aplikasi dari program akan tersedia di MVP 2. Program terpilih: {programId}.
        </p>
      ) : null}
      {applications.length === 0 ? (
        <EmptyState
          title="Belum ada aplikasi"
          description="Pipeline siap menampilkan data Application. Belum ada baris di database."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {STAGES.map((stage) => {
            const items = applications.filter((item) => item.stage === stage);
            if (items.length === 0) return null;
            return (
              <Card key={stage}>
                <h2 className="text-sm font-semibold">
                  {stage} · {items.length}
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {items.map((item) => (
                    <li key={item.id}>
                      {item.program.name} · {item.program.university.name}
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
