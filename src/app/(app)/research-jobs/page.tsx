import Link from "next/link";
import { requireOwnerPage } from "@/lib/owner-page";
import { listResearchJobs } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { JobForm } from "@/components/research-jobs/job-form";
import { formatDateTimeWib } from "@/lib/dates";

export default async function ResearchJobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwnerPage();
  const params = await searchParams;
  const status = Array.isArray(params.status) ? params.status[0] : params.status;
  const jobs = (await listResearchJobs()).filter((job) =>
    status ? status.split(",").includes(job.status) : true,
  );

  return (
    <section className="space-y-6">
      <PageHeader
        title="Research Jobs"
        description="Buat pekerjaan riset untuk worker AI. Worker mengambil job lewat polling HMAC, lalu hasil masuk Review Queue."
      />
      <JobForm />
      {jobs.length === 0 ? (
        <EmptyState
          title="Belum ada research job"
          description="Buat job pertama agar worker dapat melakukan polling."
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Card key={job.id}>
              <Link href={`/research-jobs/${job.id}`} className="font-semibold text-slate-900 hover:text-indigo-700">
                {job.title}
              </Link>
              <p className="mt-1 text-sm text-slate-600">
                {job.status} · {job.priority} · {job.targetType ?? "general"} · {formatDateTimeWib(job.createdAt)}
              </p>
              <p className="text-xs text-slate-500">{job.worker?.name ?? "Belum diklaim"}</p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
