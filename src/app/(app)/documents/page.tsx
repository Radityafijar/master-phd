import { requireOwnerPage } from "@/lib/owner-page";
import { listDocuments } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { formatDateWib } from "@/lib/dates";

export default async function DocumentsPage() {
  await requireOwnerPage();
  const documents = await listDocuments();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Checklist Dokumen"
        description="Dokumen aplikasi dari model Document. Workflow status menyusul pada issue #32–#33."
      />
      {documents.length === 0 ? (
        <EmptyState
          title="Belum ada dokumen"
          description="Checklist akan terisi setelah dokumen ditambahkan pada MVP 2."
        />
      ) : (
        <div className="space-y-3">
          {documents.map((document) => (
            <Card key={document.id}>
              <h2 className="font-semibold">{document.name}</h2>
              <p className="mt-1 text-sm text-slate-600">
                {document.category} · {document.status} · {formatDateWib(document.targetDate)}
              </p>
              {document.application ? (
                <p className="text-xs text-slate-500">
                  {document.application.program.name}
                </p>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
