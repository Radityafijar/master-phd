import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export function PlaceholderPage({
  title,
  description,
  emptyTitle,
  emptyDescription,
}: {
  title: string;
  description: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  return (
    <section className="space-y-6">
      <PageHeader title={title} description={description} />
      <EmptyState
        title={emptyTitle ?? "Belum ada data"}
        description={
          emptyDescription ??
          "Halaman ini sudah memakai tata letak baru. Fitur lengkap menyusul sesuai issue MVP terkait."
        }
      />
    </section>
  );
}
