import { requireOwnerPage } from "@/lib/owner-page";
import { listReviewItems } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";

export default async function ReviewPage() {
  await requireOwnerPage();
  const items = await listReviewItems();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Review Queue"
        description="Item ingest menunggu tinjauan Owner. Aksi setujui/tolak menyusul pada issue #51–#52."
      />
      {items.length === 0 ? (
        <EmptyState
          title="Antrean review kosong"
          description="Belum ada ReviewItem. Ingest worker belum diaktifkan pada rilis ini."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id}>
              <h2 className="font-semibold">
                {item.entity} · {item.externalKey}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {item.status} · {item.operation} · {item.confidence}
              </p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
