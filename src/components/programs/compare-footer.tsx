"use client";

import Link from "next/link";

export function CompareFooter({ selectedIds }: { selectedIds: string[] }) {
  if (selectedIds.length === 0) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white p-3 shadow-lg md:left-60">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <p className="text-sm text-slate-700">{selectedIds.length} program dipilih</p>
        <Link
          href={`/programs/compare?ids=${selectedIds.join(",")}`}
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white"
        >
          Bandingkan ({selectedIds.length})
        </Link>
      </div>
    </div>
  );
}
