"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function SupervisorFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <label className="block max-w-xs text-sm">
      Status
      <select
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm"
        value={searchParams.get("status") ?? ""}
        onChange={(event) => {
          const params = new URLSearchParams(searchParams.toString());
          if (!event.target.value) {
            params.delete("status");
          } else {
            params.set("status", event.target.value);
          }
          router.push(`/supervisors?${params.toString()}`);
        }}
        aria-label="Status"
      >
        <option value="">Semua</option>
        <option value="Contacted">Contacted</option>
        <option value="NOT_CONTACTED">Not Contacted</option>
        <option value="EMAIL_SENT">Email Sent</option>
        <option value="FOLLOW_UP_SENT">Follow-up Sent</option>
        <option value="REPLIED_POSITIVE">Replied Positive</option>
        <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
        <option value="DECLINED">Declined</option>
      </select>
    </label>
  );
}
