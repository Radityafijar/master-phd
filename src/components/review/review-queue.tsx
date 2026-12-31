"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DiffView } from "@/components/review/diff-view";

type ReviewItemView = {
  id: string;
  entity: string;
  externalKey: string;
  operation: string;
  status: string;
  proposedData: Record<string, unknown>;
  currentData: Record<string, unknown> | null;
  sourceUrl: string;
  batch: { job: { id: string; title: string } | null };
};

export function ReviewQueue({ items }: { items: ReviewItemView[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editJson, setEditJson] = useState("");
  const [error, setError] = useState<string | null>(null);

  const selectedCount = selected.length;
  const editing = useMemo(
    () => items.find((item) => item.id === editId) ?? null,
    [editId, items],
  );

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  async function approve(id: string, proposedData?: Record<string, unknown>, force = false) {
    setError(null);
    const response = await fetch(`/api/internal/review-items/${id}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ proposedData, force }),
    });
    const payload = (await response.json().catch(() => null)) as { error?: string; stale?: boolean } | null;
    if (response.status === 409 && payload?.stale) {
      const proceed = window.confirm(
        "Data has been updated since this item was submitted. Approve anyway?",
      );
      if (proceed) {
        await approve(id, proposedData, true);
      }
      return;
    }
    if (!response.ok) {
      setError(payload?.error ?? "Gagal approve");
      return;
    }
    router.refresh();
  }

  async function reject(id: string, rejectNote: string) {
    setError(null);
    const response = await fetch(`/api/internal/review-items/${id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note: rejectNote }),
    });
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "Gagal reject");
      return;
    }
    router.refresh();
  }

  async function batch(action: "approve" | "reject") {
    const response = await fetch("/api/internal/review-items/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selected, action, note }),
    });
    if (!response.ok) {
      setError("Gagal memproses batch");
      return;
    }
    setSelected([]);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {selectedCount > 0 ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
          <Button onClick={() => batch("approve")}>Approve Selected ({selectedCount})</Button>
          <Button variant="secondary" onClick={() => batch("reject")}>
            Reject Selected ({selectedCount})
          </Button>
          <input
            className="rounded-lg border border-slate-300 px-2 py-1 text-sm"
            placeholder="Catatan reject"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </div>
      ) : null}
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      {items.map((item) => (
        <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                checked={selected.includes(item.id)}
                onChange={() => toggle(item.id)}
              />
              <span>
                <span className="font-semibold">
                  {item.entity} · {item.externalKey}
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  {item.operation} · {item.status}
                </span>
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => approve(item.id)}>Approve</Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setEditId(item.id);
                  setEditJson(JSON.stringify(item.proposedData, null, 2));
                }}
              >
                Edit & Approve
              </Button>
              <Button
                variant="danger"
                onClick={() => reject(item.id, note || "Ditolak Owner")}
              >
                Reject
              </Button>
            </div>
          </div>
          {item.batch.job ? (
            <p className="mt-2 text-xs">
              From job:{" "}
              <Link href={`/research-jobs/${item.batch.job.id}`} className="text-indigo-700">
                {item.batch.job.title}
              </Link>
            </p>
          ) : null}
          <button
            type="button"
            className="mt-2 text-xs font-semibold text-indigo-700"
            onClick={() => setExpanded(expanded === item.id ? null : item.id)}
          >
            {expanded === item.id ? "Tutup detail" : "Lihat diff"}
          </button>
          {expanded === item.id ? (
            <div className="mt-3">
              <DiffView current={item.currentData} proposed={item.proposedData} />
            </div>
          ) : null}
        </article>
      ))}
      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-5">
            <h2 className="font-semibold">Edit & Approve</h2>
            <textarea
              className="mt-3 h-64 w-full rounded-lg border border-slate-300 p-2 font-mono text-xs"
              value={editJson}
              onChange={(event) => setEditJson(event.target.value)}
            />
            <div className="mt-3 flex gap-2">
              <Button
                onClick={async () => {
                  try {
                    const parsed = JSON.parse(editJson) as Record<string, unknown>;
                    await approve(editing.id, parsed);
                    setEditId(null);
                  } catch {
                    setError("JSON usulan tidak valid");
                  }
                }}
              >
                Simpan & Approve
              </Button>
              <Button variant="secondary" onClick={() => setEditId(null)}>
                Batal
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
