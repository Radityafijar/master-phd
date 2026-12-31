"use client";

import { useRouter } from "next/navigation";
import type { DocumentStatus } from "@prisma/client";
import { DOCUMENT_STATUSES } from "@/lib/document-meta";

const LABELS: Record<DocumentStatus, string> = {
  NOT_STARTED: "Not Started",
  IN_PROGRESS: "In Progress",
  DRAFT_READY: "Draft Ready",
  SUBMITTED: "Submitted",
  VERIFIED: "Verified",
};

export function DocumentFilters({ status }: { status: string }) {
  const router = useRouter();
  return (
    <label className="block max-w-xs text-sm">
      Filter status
      <select
        aria-label="Filter status"
        className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
        value={status}
        onChange={(event) => {
          const next = event.target.value;
          router.push(next ? `/documents?status=${next}` : "/documents");
        }}
      >
        <option value="">Semua status</option>
        {DOCUMENT_STATUSES.map((item) => (
          <option key={item} value={item}>
            {LABELS[item]}
          </option>
        ))}
      </select>
    </label>
  );
}
