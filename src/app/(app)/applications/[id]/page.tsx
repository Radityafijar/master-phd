import { notFound } from "next/navigation";
import Link from "next/link";
import { requireOwnerPage } from "@/lib/owner-page";
import { getApplicationById } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StageForm } from "@/components/applications/stage-form";
import { SetBreadcrumbLabel } from "@/components/layout/set-breadcrumb-label";
import { STAGE_LABELS } from "@/lib/application-stages";
import { formatDateTimeWib } from "@/lib/dates";

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwnerPage();
  const { id } = await params;
  const application = await getApplicationById(id);
  if (!application) {
    notFound();
  }

  return (
    <section className="space-y-6">
      <SetBreadcrumbLabel label={application.program.name} />
      <PageHeader
        title={application.program.name}
        description={`${application.program.university.name} · ${application.intake ?? "Intake belum diisi"}`}
        actions={
          <Link
            href="/applications"
            className="inline-flex rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
          >
            Kembali ke pipeline
          </Link>
        }
      />
      <div className="flex flex-wrap gap-2">
        <Badge tone="indigo">{STAGE_LABELS[application.stage]}</Badge>
        <span className="text-sm text-slate-600">
          Pendanaan: {application.fundingPlan ?? "—"}
        </span>
      </div>
      <Card>
        <h2 className="font-semibold">Ubah tahap</h2>
        <div className="mt-3">
          <StageForm
            key={application.stage}
            applicationId={application.id}
            stage={application.stage}
          />
        </div>
      </Card>
      <Card>
        <h2 className="font-semibold">Riwayat tahap</h2>
        <ol className="mt-3 space-y-3">
          {application.stageHistory.map((event) => (
            <li key={event.id} className="border-l-2 border-indigo-200 pl-3 text-sm">
              <p className="font-medium text-slate-900">
                {event.fromStage ? STAGE_LABELS[event.fromStage] : "Awal"} →{" "}
                {STAGE_LABELS[event.toStage]}
              </p>
              <p className="text-xs text-slate-500">{formatDateTimeWib(event.changedAt)}</p>
              {event.note ? <p className="mt-1 text-slate-600">{event.note}</p> : null}
            </li>
          ))}
        </ol>
      </Card>
    </section>
  );
}
