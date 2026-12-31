import { requireOwnerPage } from "@/lib/owner-page";
import { listApplications, listDocuments } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { DocumentForm } from "@/components/documents/document-form";
import { DocumentList } from "@/components/documents/document-list";

export default async function DocumentsPage() {
  await requireOwnerPage();
  const [documents, applications] = await Promise.all([
    listDocuments(),
    listApplications(),
  ]);
  const applicationOptions = applications.map((item) => ({
    id: item.id,
    label: `${item.program.name} · ${item.intake ?? "Intake"}`,
  }));

  return (
    <section className="space-y-6">
      <PageHeader
        title="Checklist Dokumen"
        description="Lacak status dokumen aplikasi, tautan berkas, dan aplikasi terkait."
      />
      <DocumentForm applications={applicationOptions} />
      {documents.length === 0 ? (
        <EmptyState
          title="Belum ada dokumen"
          description="Tambah dokumen pertama untuk mulai checklist."
        />
      ) : (
        <DocumentList
          documents={documents.map((document) => ({
            id: document.id,
            name: document.name,
            category: document.category,
            status: document.status,
            targetDate: document.targetDate,
            fileUrl: document.fileUrl,
            applicationId: document.applicationId,
            application: document.application,
          }))}
          applications={applicationOptions}
        />
      )}
    </section>
  );
}
