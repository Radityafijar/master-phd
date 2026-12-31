import { getProgramsByIds } from "@/lib/queries/programs";
import { ComparisonTable } from "@/components/programs/comparison-table";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";

export default async function ProgramComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.ids) ? params.ids[0] : params.ids;
  const ids = raw?.split(",").filter(Boolean) ?? [];
  const programs = await getProgramsByIds(ids.slice(0, 4));

  return (
    <section className="space-y-6">
      <PageHeader
        title="Perbandingan Program"
        description="Bandingkan 2–4 program secara berdampingan. Prioritas pendanaan terbaik ditandai."
      />
      {programs.length < 2 ? (
        <EmptyState
          title="Pilih minimal 2 program untuk membandingkan"
          description="Centang program di daftar Program, lalu buka perbandingan."
          action={
            <Link
              href="/programs"
              className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Kembali ke Program
            </Link>
          }
        />
      ) : (
        <ComparisonTable programs={programs} />
      )}
    </section>
  );
}
