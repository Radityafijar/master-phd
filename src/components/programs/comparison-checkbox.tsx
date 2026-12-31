"use client";

import { useCompareSelection } from "@/components/programs/compare-selection";

export function ComparisonCheckbox({ programId }: { programId: string }) {
  const { selectedIds, toggle } = useCompareSelection();
  const checked = selectedIds.includes(programId);
  const atLimit = selectedIds.length >= 4 && !checked;

  return (
    <label
      className="flex items-center gap-2 text-xs text-slate-600"
      title={atLimit ? "Maksimal 4 program untuk dibandingkan" : undefined}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={atLimit}
        onChange={() => toggle(programId)}
        aria-label="Pilih untuk dibandingkan"
      />
      Bandingkan
    </label>
  );
}
