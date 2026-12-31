"use client";

import Link from "next/link";

export function CompareFooter({ selectedIds }: { selectedIds: string[] }) {
  if (selectedIds.length === 0) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-14 z-20 border-t border-slate-200 bg-white p-3 shadow-lg lg:bottom-0 lg:left-64">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <p className="text-sm text-slate-700">{selectedIds.length} program dipilih</p>
        <Link
          href={`/programs/compare?ids=${selectedIds.join(",")}`}
          className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white"
        >
          Bandingkan ({selectedIds.length})
        </Link>
      </div>
    </div>
  );
}
