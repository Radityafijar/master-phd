import { Suspense } from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import {
  listProgramFilterOptions,
  listPrograms,
  parseProgramFilters,
} from "@/lib/queries/programs";
import { ProgramFilters } from "@/components/programs/program-filters";
import { ProgramsBrowser } from "@/components/programs/programs-browser";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ViewerReadOnlyNotice } from "@/components/ui/viewer-notice";

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = parseProgramFilters(params);
  const compareParam = Array.isArray(params.compare)
    ? params.compare[0]
    : params.compare;
  const selectedIds = compareParam?.split(",").filter(Boolean) ?? [];
  const [programs, options, user] = await Promise.all([
    listPrograms(filters),
    listProgramFilterOptions(),
    getCurrentUser(),
  ]);

  return (
    <section className="space-y-6 pb-20">
      <PageHeader
        title="Program Studi"
        description="Shortlist S2/S3 dengan filter negara, bidang, jendela studi, dan prioritas pendanaan. LPDP tetap terlihat sebagai fallback terendah."
      />
      {user?.role === "VIEWER" ? <ViewerReadOnlyNotice pageName="Program" /> : null}
      <Suspense>
        <ProgramFilters options={options} />
      </Suspense>
      {programs.length === 0 ? (
        <EmptyState
          title="Tidak ada program yang cocok"
          description="Ubah filter atau reset pencarian untuk melihat shortlist lengkap."
          action={
            <Link
              href="/programs"
              className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Reset filter
            </Link>
          }
        />
      ) : (
        <Suspense>
          <ProgramsBrowser programs={programs} initialIds={selectedIds} />
        </Suspense>
      )}
    </section>
  );
}
