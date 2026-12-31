import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import {
  listProgramFilterOptions,
  listPrograms,
  parseProgramFilters,
} from "@/lib/queries/programs";
import { ProgramFilters } from "@/components/programs/program-filters";
import { ProgramsBrowser } from "@/components/programs/programs-browser";
import Link from "next/link";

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
    <section className="space-y-4 pb-20">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">Program</h1>
        {user?.role === "OWNER" ? (
          <span className="sr-only">Owner dapat mengelola program</span>
        ) : null}
      </div>
      <Suspense>
        <ProgramFilters options={options} />
      </Suspense>
      {programs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p>Tidak ada program yang cocok</p>
          <Link href="/programs" className="mt-3 inline-block text-sm text-indigo-700">
            Reset filter
          </Link>
        </div>
      ) : (
        <Suspense>
          <ProgramsBrowser programs={programs} initialIds={selectedIds} />
        </Suspense>
      )}
    </section>
  );
}
