import { Suspense } from "react";
import {
  listScholarships,
  parseScholarshipFilters,
} from "@/lib/queries/scholarships";
import { ScholarshipCard } from "@/components/scholarships/scholarship-card";
import { ScholarshipFilters } from "@/components/scholarships/scholarship-filters";

export default async function ScholarshipsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scholarships = await listScholarships(
    parseScholarshipFilters(await searchParams),
  );

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Beasiswa</h1>
      <Suspense>
        <ScholarshipFilters />
      </Suspense>
      <div className="grid gap-3 md:grid-cols-2">
        {scholarships.map((scholarship) => (
          <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
        ))}
      </div>
    </section>
  );
}
