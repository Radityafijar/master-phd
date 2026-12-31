import { getProgramsByIds } from "@/lib/queries/programs";
import { ComparisonTable } from "@/components/programs/comparison-table";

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
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Perbandingan Program</h1>
      {programs.length < 2 ? (
        <p>Pilih minimal 2 program untuk membandingkan</p>
      ) : (
        <ComparisonTable programs={programs} />
      )}
    </section>
  );
}
