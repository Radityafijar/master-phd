import { Suspense } from "react";
import {
  listScholarships,
  parseScholarshipFilters,
} from "@/lib/queries/scholarships";
import { ScholarshipCard } from "@/components/scholarships/scholarship-card";
import { ScholarshipFilters } from "@/components/scholarships/scholarship-filters";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export default async function ScholarshipsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scholarships = await listScholarships(
    parseScholarshipFilters(await searchParams),
  );

  return (
    <section className="space-y-6">
      <PageHeader
        title="Pelacak Beasiswa Penuh"
        description="Skema pendanaan diurutkan menurut prioritas. Fellowship kampus tampil lebih dulu; LPDP adalah fallback terakhir."
      />
      <Suspense>
        <ScholarshipFilters />
      </Suspense>
      {scholarships.length === 0 ? (
        <EmptyState
          title="Tidak ada beasiswa yang cocok"
          description="Ubah filter prioritas pendanaan untuk melihat skema lain."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {scholarships.map((scholarship) => (
            <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
          ))}
        </div>
      )}
    </section>
  );
}
