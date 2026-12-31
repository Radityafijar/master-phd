"use client";

import { useRouter } from "next/navigation";
import type { DocumentStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DocumentStatusBadge } from "@/components/documents/status-badge";
import { QuickStatusActions } from "@/components/documents/quick-status-actions";
import { StatusWorkflow } from "@/components/documents/status-workflow";
import { Badge } from "@/components/ui/badge";
import {
  DOCUMENT_CATEGORY_LABELS,
  DOCUMENT_STATUSES,
  DOCUMENT_STATUS_LABELS,
  isDocumentCategory,
} from "@/lib/document-meta";
import { isDocumentOverdue } from "@/lib/document-workflow";
import { formatDateWib } from "@/lib/dates";

export type DocumentCardData = {
  id: string;
  name: string;
  category: string;
  status: DocumentStatus;
  targetDate: string | Date | null;
  fileUrl: string | null;
  applicationId: string | null;
  application?: { program: { name: string } } | null;
};

export function DocumentCard({
  document,
  applications,
}: {
  document: DocumentCardData;
  applications: Array<{ id: string; label: string }>;
}) {
  const router = useRouter();
  const overdue = isDocumentOverdue(document.targetDate, document.status);

  async function patch(body: Record<string, string | null>) {
    await fetch(`/api/internal/documents/${document.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Hapus dokumen ini?")) return;
    await fetch(`/api/internal/documents/${document.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <Card data-testid="document-card" data-status={document.status}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">{document.name}</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            <DocumentStatusBadge status={document.status} />
            {overdue ? (
              <Badge tone="red" data-testid="overdue-badge">
                Overdue
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {isDocumentCategory(document.category)
              ? DOCUMENT_CATEGORY_LABELS[document.category]
              : document.category}{" "}
            · {DOCUMENT_STATUS_LABELS[document.status]} · {formatDateWib(document.targetDate)}
          </p>
          <StatusWorkflow status={document.status} />
          {document.application ? (
            <p className="text-xs text-slate-500">{document.application.program.name}</p>
          ) : null}
          {document.fileUrl ? (
            <a
              href={document.fileUrl}
              className="mt-1 inline-block text-sm text-indigo-700 hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              {document.fileUrl}
            </a>
          ) : null}
        </div>
        <Button variant="danger" onClick={remove}>
          Hapus
        </Button>
      </div>
      <QuickStatusActions
        status={document.status}
        onChange={(status) => void patch({ status })}
      />
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <label className="block text-xs text-slate-600">
          Status
          <select
            className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm"
            value={document.status}
            onChange={(event) => patch({ status: event.target.value })}
          >
            {DOCUMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {DOCUMENT_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs text-slate-600">
          Tautan berkas
          <Input
            className="mt-1"
            type="url"
            defaultValue={document.fileUrl ?? ""}
            onBlur={(event) => {
              const next = event.target.value.trim();
              if (next !== (document.fileUrl ?? "")) {
                void patch({ fileUrl: next || null });
              }
            }}
          />
        </label>
        <label className="block text-xs text-slate-600">
          Aplikasi
          <select
            className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm"
            value={document.applicationId ?? ""}
            onChange={(event) => patch({ applicationId: event.target.value || null })}
          >
            <option value="">Tidak ditautkan</option>
            {applications.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </Card>
  );
}
