"use client";

import { useRouter, useSearchParams } from "next/navigation";

const WINDOW_TAGS = [
  "LATE_FALL_2027",
  "SPRING_2028",
  "FALL_2028",
  "PREREQUISITE",
  "DEPRIORITIZED_EARLY_2027",
  "IN_WINDOW",
  "INFO",
];

export function DeadlineFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  function update(key: string, value: string | boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "" || value === false) {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
    router.push(`/deadlines?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <label className="text-sm">
        Window
        <select
          className="mt-1 block rounded-lg border border-slate-300 px-2 py-2"
          value={searchParams.get("windowTag") ?? ""}
          onChange={(event) => update("windowTag", event.target.value)}
        >
          <option value="">Semua</option>
          {WINDOW_TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={searchParams.get("officialOnly") === "true"}
          onChange={(event) => update("officialOnly", event.target.checked)}
        />
        Hanya resmi
      </label>
    </div>
  );
}
