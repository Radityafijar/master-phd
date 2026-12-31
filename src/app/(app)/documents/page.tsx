import { requireOwnerPage } from "@/lib/owner-page";
import { listApplications, listDocuments } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { DocumentFilters } from "@/components/documents/document-filters";
import { DocumentForm } from "@/components/documents/document-form";
import { DocumentList } from "@/components/documents/document-list";
import { isDocumentStatus } from "@/lib/document-meta";

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwnerPage();
  const params = await searchParams;
  const statusParam = Array.isArray(params.status) ? params.status[0] : params.status;
  const status = statusParam && isDocumentStatus(statusParam) ? statusParam : "";
  const [documents, applications] = await Promise.all([
    listDocuments(),
    listApplications(),
  ]);
  const applicationOptions = applications.map((item) => ({
    id: item.id,
    label: `${item.program.name} · ${item.intake ?? "Intake"}`,
  }));
  const mapped = documents.map((document) => ({
    id: document.id,
    name: document.name,
    category: document.category,
    status: document.status,
    targetDate: document.targetDate,
    fileUrl: document.fileUrl,
    applicationId: document.applicationId,
    application: document.application,
  }));
  const visible = status ? mapped.filter((document) => document.status === status) : mapped;

  return (
    <section className="space-y-6">
      <PageHeader
        title="Checklist Dokumen"
        description="Lacak status dokumen aplikasi, tautan berkas, dan aplikasi terkait."
      />
      <DocumentForm applications={applicationOptions} />
      <DocumentFilters status={status} />
      {documents.length === 0 ? (
        <EmptyState
          title="Belum ada dokumen"
          description="Tambah dokumen pertama untuk mulai checklist."
        />
      ) : (
        <DocumentList
          documents={visible}
          progressDocuments={mapped}
          applications={applicationOptions}
        />
      )}
    </section>
  );
}
