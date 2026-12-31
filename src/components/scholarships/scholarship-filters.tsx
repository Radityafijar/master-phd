"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function ScholarshipFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <label className="block max-w-xs rounded-xl border border-slate-200 bg-white p-4 text-sm">
      Prioritas pendanaan
      <select
        className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2"
        value={searchParams.get("fundingPriority") ?? ""}
        onChange={(event) => {
          const params = new URLSearchParams(searchParams.toString());
          if (event.target.value) {
            params.set("fundingPriority", event.target.value);
          } else {
            params.delete("fundingPriority");
          }
          router.push(`/scholarships?${params.toString()}`);
        }}
      >
        <option value="">Semua</option>
        <option value="1,2">1,2 (Full funding)</option>
        <option value="3,4">3,4</option>
        <option value="5,6">5,6</option>
      </select>
    </label>
  );
}
