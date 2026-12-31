"use client";

import { CompareFooter } from "@/components/programs/compare-footer";
import { CompareSelectionProvider, useCompareSelection } from "@/components/programs/compare-selection";
import { ProgramCard } from "@/components/programs/program-card";

type ProgramItem = {
  id: string;
  name: string;
  level: string;
  windowTag: string;
  fundingPriority: number | null;
  greStatus?: "required" | "optional" | null;
  university: { name: string; country: string };
};

function ProgramsBrowserInner({ programs }: { programs: ProgramItem[] }) {
  const { selectedIds } = useCompareSelection();

  return (
    <>
      <div className="grid gap-3 md:grid-cols-2">
        {programs.map((program) => (
          <ProgramCard key={program.id} program={program} />
        ))}
      </div>
      <CompareFooter selectedIds={selectedIds} />
    </>
  );
}

export function ProgramsBrowser({
  programs,
  initialIds,
}: {
  programs: ProgramItem[];
  initialIds: string[];
}) {
  return (
    <CompareSelectionProvider initialIds={initialIds}>
      <ProgramsBrowserInner programs={programs} />
    </CompareSelectionProvider>
  );
}
