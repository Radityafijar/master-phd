"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatChecklistProgress } from "@/lib/prep-meta";

export function ChecklistSection({
  items,
  progress,
}: {
  items: Array<{ id: string; title: string; done: boolean }>;
  progress: string;
}) {
  const router = useRouter();
  const [pendingDone, setPendingDone] = useState<Record<string, boolean>>({});
  const displayItems = items.map((item) => ({
    ...item,
    done: pendingDone[item.id] ?? item.done,
  }));
  const doneCount = displayItems.filter((item) => item.done).length;
  const displayProgress =
    Object.keys(pendingDone).length > 0
      ? formatChecklistProgress(doneCount, displayItems.length)
      : progress;

  async function toggle(id: string, done: boolean) {
    setPendingDone((current) => ({ ...current, [id]: done }));
    const response = await fetch(`/api/internal/checklist-items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done }),
    });
    if (!response.ok) {
      setPendingDone((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      return;
    }
    router.refresh();
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5" data-testid="checklist-section">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Checklist</h2>
        <span className="text-sm text-slate-600">{displayProgress}</span>
      </div>
      {displayItems.length === 0 ? (
        <p className="mt-2 text-sm text-slate-600">Belum ada item checklist.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {displayItems.map((item) => (
            <li key={item.id} className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={item.done}
                onChange={(event) => toggle(item.id, event.target.checked)}
                aria-label={item.title}
              />
              <span className={item.done ? "text-slate-500 line-through" : ""}>{item.title}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
