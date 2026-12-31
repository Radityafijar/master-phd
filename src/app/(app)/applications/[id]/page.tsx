import { notFound } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getApplicationById } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ApplicationEditForm } from "@/components/applications/application-edit-form";
import { StageForm } from "@/components/applications/stage-form";
import { StageHistory } from "@/components/applications/stage-history";
import { SetBreadcrumbLabel } from "@/components/layout/set-breadcrumb-label";
import { STAGE_LABELS } from "@/lib/application-stages";
import { DOCUMENT_CATEGORY_LABELS, DOCUMENT_STATUS_LABELS, isDocumentCategory, isDocumentStatus } from "@/lib/document-meta";
import { formatDateWib } from "@/lib/dates";

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [user, application] = await Promise.all([
    getCurrentUser(),
    getApplicationById(id),
  ]);
  if (!application) {
    notFound();
  }
  const canMutate = user?.role === "OWNER";

  return (
    <section className="space-y-6">
      <SetBreadcrumbLabel label={application.program.name} />
      <PageHeader
        title={application.program.name}
        description={`${application.program.university.name} · ${application.intake ?? "Intake belum diisi"}`}
        actions={
          <div className="flex flex-wrap gap-2">
            {canMutate ? (
              <ApplicationEditForm
                applicationId={application.id}
                intake={application.intake}
                fundingPlan={application.fundingPlan}
              />
            ) : null}
            <Link
              href="/applications"
              className="inline-flex rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
            >
              Kembali ke pipeline
            </Link>
          </div>
        }
      />
      <div className="flex flex-wrap gap-2">
        <Badge tone="indigo">{STAGE_LABELS[application.stage]}</Badge>
        <span className="text-sm text-slate-600">
          Intake: {application.intake ?? "—"}
        </span>
        <span className="text-sm text-slate-600">
          Pendanaan: {application.fundingPlan ?? "—"}
        </span>
      </div>
      {canMutate ? (
        <Card>
          <h2 className="font-semibold">Advance Stage</h2>
          <div className="mt-3">
            <StageForm
              key={application.stage}
              applicationId={application.id}
              stage={application.stage}
            />
          </div>
        </Card>
      ) : null}
      {canMutate ? (
        <Card>
          <h2 className="font-semibold">Dokumen</h2>
          {application.documents.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">Belum ada dokumen tertaut.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {application.documents.map((document) => (
                <li key={document.id}>
                  <p className="font-medium text-slate-900">{document.name}</p>
                  <p className="text-xs text-slate-500">
                    {isDocumentCategory(document.category)
                      ? DOCUMENT_CATEGORY_LABELS[document.category]
                      : document.category}{" "}
                    ·{" "}
                    {isDocumentStatus(document.status)
                      ? DOCUMENT_STATUS_LABELS[document.status]
                      : document.status}{" "}
                    · {formatDateWib(document.targetDate)}
                  </p>
                  {document.fileUrl ? (
                    <a
                      href={document.fileUrl}
                      className="text-xs text-indigo-700 hover:underline"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Buka berkas
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Card>
      ) : null}
      <Card>
        <h2 className="font-semibold">Riwayat tahap</h2>
        <StageHistory events={application.stageHistory} currentStage={application.stage} />
      </Card>
    </section>
  );
}
