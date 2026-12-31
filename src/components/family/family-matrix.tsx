"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MatrixRow } from "@/components/family/matrix-row";
import { buildFamilyMatrix, type FamilyProgram } from "@/lib/family-matrix";

export function FamilyMatrix({ programs }: { programs: FamilyProgram[] }) {
  const [shortlistedOnly, setShortlistedOnly] = useState(false);
  const rows = useMemo(
    () => buildFamilyMatrix(programs, shortlistedOnly),
    [programs, shortlistedOnly],
  );
  const hasSupport = programs.some((program) => program.familySupport);

  if (!hasSupport) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Dukungan keluarga</h2>
        <p className="mt-2 text-sm text-slate-700">Belum ada data dukungan keluarga</p>
        <Link href="/programs" className="mt-2 inline-block text-sm text-indigo-700 hover:underline">
          Lihat program
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-3" data-testid="family-matrix">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Dukungan keluarga</h2>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={shortlistedOnly}
            onChange={(event) => setShortlistedOnly(event.target.checked)}
          />
          Hanya negara shortlisted
        </label>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left">
              <th className="p-3">Country</th>
              <th className="p-3">Dependent Visa</th>
              <th className="p-3">Housing</th>
              <th className="p-3">Maternity</th>
              <th className="p-3">Remote Work</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <MatrixRow key={row.country} row={row} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
