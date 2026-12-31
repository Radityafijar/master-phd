"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDateWib } from "@/lib/dates";

export type MilestoneItem = {
  id: string;
  title: string;
  dueDate: string | Date | null;
  status: string;
};

const STATUS_LABELS: Record<string, string> = {
  NOT_STARTED: "Belum mulai",
  IN_PROGRESS: "Berjalan",
  COMPLETED: "Selesai",
  planned: "Belum mulai",
};

export function MilestoneList({
  goalId,
  milestones,
  canMutate,
}: {
  goalId: string;
  milestones: MilestoneItem[];
  canMutate: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function addMilestone(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch(`/api/internal/goals/${goalId}/milestones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, dueDate: dueDate || null }),
    });
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "Gagal menambah milestone");
      return;
    }
    setTitle("");
    setDueDate("");
    router.refresh();
  }

  async function setStatus(id: string, status: string) {
    await fetch(`/api/internal/milestones/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Hapus milestone ini?")) return;
    await fetch(`/api/internal/milestones/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {milestones.length === 0 ? (
        <p className="text-sm text-slate-500">Belum ada milestone.</p>
      ) : (
        <ul className="space-y-2">
          {milestones.map((milestone) => (
            <li
              key={milestone.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm"
            >
              <div>
                <p className="font-medium text-slate-900">{milestone.title}</p>
                <p className="text-xs text-slate-500">
                  {formatDateWib(milestone.dueDate)} ·{" "}
                  {STATUS_LABELS[milestone.status] ?? milestone.status}
                </p>
              </div>
              {canMutate ? (
                <div className="flex flex-wrap gap-2">
                  {milestone.status !== "COMPLETED" ? (
                    <Button
                      variant="secondary"
                      onClick={() => setStatus(milestone.id, "COMPLETED")}
                    >
                      Tandai selesai
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      onClick={() => setStatus(milestone.id, "IN_PROGRESS")}
                    >
                      Buka lagi
                    </Button>
                  )}
                  <Button variant="ghost" onClick={() => remove(milestone.id)}>
                    Hapus
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {canMutate ? (
        <form onSubmit={addMilestone} className="grid gap-2 md:grid-cols-[1fr_160px_auto]">
          <Input
            aria-label="Judul milestone"
            placeholder="Milestone baru"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
          <Input
            aria-label="Jatuh tempo milestone"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
          <Button type="submit">Tambah milestone</Button>
        </form>
      ) : null}
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
    </div>
  );
}
