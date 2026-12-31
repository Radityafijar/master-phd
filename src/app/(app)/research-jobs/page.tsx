import { requireOwnerPage } from "@/lib/owner-page";
import { listResearchJobs } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { formatDateWib } from "@/lib/dates";

export default async function ResearchJobsPage() {
  await requireOwnerPage();
  const jobs = await listResearchJobs();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Research Jobs"
        description="Antrian pekerjaan worker dari model ResearchJob. API HMAC menyusul pada issue #45–#50."
      />
      {jobs.length === 0 ? (
        <EmptyState
          title="Belum ada research job"
          description="Job akan muncul setelah worker API MVP 4 diaktifkan."
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Card key={job.id}>
              <h2 className="font-semibold">{job.title}</h2>
              <p className="mt-1 text-sm text-slate-600">
                {job.status} · {job.priority} · {formatDateWib(job.dueAt)}
              </p>
              <p className="text-xs text-slate-500">{job.worker?.name ?? "Belum diklaim"}</p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
