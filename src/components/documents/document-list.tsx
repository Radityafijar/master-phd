import { DocumentCard, type DocumentCardData } from "@/components/documents/document-card";
import {
  DOCUMENT_CATEGORIES,
  DOCUMENT_CATEGORY_LABELS,
} from "@/lib/document-meta";

export function DocumentList({
  documents,
  applications,
}: {
  documents: DocumentCardData[];
  applications: Array<{ id: string; label: string }>;
}) {
  return (
    <div className="space-y-6">
      {DOCUMENT_CATEGORIES.map((category) => {
        const items = documents.filter((document) => document.category === category);
        if (items.length === 0) return null;
        return (
          <section key={category} className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-700">
              {DOCUMENT_CATEGORY_LABELS[category]} · {items.length}
            </h2>
            {items.map((document) => (
              <DocumentCard
                key={document.id}
                document={document}
                applications={applications}
              />
            ))}
          </section>
        );
      })}
      {documents
        .filter(
          (document) =>
            !DOCUMENT_CATEGORIES.includes(
              document.category as (typeof DOCUMENT_CATEGORIES)[number],
            ),
        )
        .map((document) => (
          <DocumentCard
            key={document.id}
            document={document}
            applications={applications}
          />
        ))}
    </div>
  );
}
